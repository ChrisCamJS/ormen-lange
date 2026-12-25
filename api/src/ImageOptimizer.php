<?php
/**
 * Automatic WebP Image Optimizer using PHP GD + exif + fileinfo.
 * Validates MIME & size, fixes orientation, resizes full & thumbnail, saves as WebP.
 */

class ImageOptimizer
{
    private array $config;

    public function __construct(array $config)
    {
        $this->config = $config['uploads'] ?? [];
    }

    public function processUpload(array $file): array
    {
        if (!isset($file['error']) || is_array($file['error'])) {
            return ['ok' => false, 'status' => 400, 'error' => 'Invalid upload payload.'];
        }

        if ($file['error'] !== UPLOAD_ERR_OK) {
            return ['ok' => false, 'status' => 400, 'error' => $this->uploadErrorMessage($file['error'])];
        }

        $maxBytes = (int) ($this->config['max_bytes'] ?? 5 * 1024 * 1024);
        $originalSize = (int) ($file['size'] ?? 0);
        if ($originalSize <= 0 || $originalSize > $maxBytes) {
            $maxMb = round($maxBytes / (1024 * 1024), 1);
            return ['ok' => false, 'status' => 422, 'error' => "Image must be smaller than {$maxMb} MB."];
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file['tmp_name']) ?: '';
        $allowed = $this->config['allowed_mimes'] ?? ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

        if (!in_array($mime, $allowed, true)) {
            return ['ok' => false, 'status' => 422, 'error' => 'Only JPEG, PNG, WebP, and GIF images are allowed.'];
        }

        $uploadDir = $this->config['dir'];
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $source = $this->loadImage($file['tmp_name'], $mime);
        if (!$source) {
            return ['ok' => false, 'status' => 422, 'error' => 'Could not decode image file.'];
        }

        // Apply EXIF orientation fix for JPEGs
        if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
            $exif = @exif_read_data($file['tmp_name']);
            $orientation = (int) ($exif['Orientation'] ?? 1);
            $source = $this->fixOrientation($source, $orientation);
        }

        $srcW = imagesx($source);
        $srcH = imagesy($source);
        $maxW = (int) ($this->config['max_width'] ?? 1600);
        $thumbW = (int) ($this->config['thumb_width'] ?? 480);
        $quality = (int) ($this->config['webp_quality'] ?? 82);

        $id = bin2hex(random_bytes(8));
        $fullFilename = $id . '.webp';
        $thumbFilename = $id . '-thumb.webp';

        $fullResized = $this->resizeIfNeeded($source, $srcW, $srcH, $maxW);
        $finalW = imagesx($fullResized);
        $finalH = imagesy($fullResized);
        $fullPath = $uploadDir . '/' . $fullFilename;

        $savedFull = imagewebp($fullResized, $fullPath, $quality);
        if (!$savedFull) {
            imagedestroy($source);
            if ($fullResized !== $source) {
                imagedestroy($fullResized);
            }
            return ['ok' => false, 'status' => 500, 'error' => 'Failed to save optimized WebP image.'];
        }

        $thumbResized = $this->resizeIfNeeded($fullResized, $finalW, $finalH, $thumbW);
        $thumbPath = $uploadDir . '/' . $thumbFilename;
        imagewebp($thumbResized, $thumbPath, max(70, $quality - 5));

        if ($thumbResized !== $fullResized && $thumbResized !== $source) {
            imagedestroy($thumbResized);
        }
        if ($fullResized !== $source) {
            imagedestroy($fullResized);
        }
        imagedestroy($source);

        $optimizedSize = (int) filesize($fullPath);
        $publicBase = rtrim($this->config['public_path'] ?? '/api/uploads', '/');

        return [
            'ok' => true,
            'image' => [
                'id' => $id,
                'url' => $publicBase . '/' . $fullFilename,
                'thumbUrl' => $publicBase . '/' . $thumbFilename,
                'filename' => $fullFilename,
                'alt' => pathinfo((string) ($file['name'] ?? 'Uploaded image'), PATHINFO_FILENAME),
                'caption' => '',
                'width' => $finalW,
                'height' => $finalH,
                'originalBytes' => $originalSize,
                'optimizedBytes' => $optimizedSize,
                'savedPercent' => $originalSize > 0
                    ? max(0, round((1 - $optimizedSize / $originalSize) * 100))
                    : 0,
                'createdAt' => gmdate('Y-m-d H:i:s'),
            ],
        ];
    }

    public function deleteFiles(array $image): void
    {
        $uploadDir = $this->config['dir'];
        $filename = basename((string) ($image['filename'] ?? ''));
        if ($filename === '' || !preg_match('/^[a-f0-9]+\.webp$/', $filename)) {
            return;
        }
        $thumb = str_replace('.webp', '-thumb.webp', $filename);
        foreach ([$filename, $thumb] as $file) {
            $path = $uploadDir . '/' . $file;
            if (is_file($path)) {
                @unlink($path);
            }
        }
    }

    private function loadImage(string $path, string $mime): ?GdImage
    {
        $img = match ($mime) {
            'image/jpeg' => @imagecreatefromjpeg($path),
            'image/png' => @imagecreatefrompng($path),
            'image/webp' => @imagecreatefromwebp($path),
            'image/gif' => @imagecreatefromgif($path),
            default => false,
        };

        if (!$img instanceof GdImage) {
            return null;
        }

        // Convert palette images to truecolor so WebP supports alpha cleanly
        if (!imageistruecolor($img)) {
            imagepalettetotruecolor($img);
        }
        imagealphablending($img, true);
        imagesavealpha($img, true);

        return $img;
    }

    private function fixOrientation(GdImage $img, int $orientation): GdImage
    {
        return match ($orientation) {
            3 => imagerotate($img, 180, 0) ?: $img,
            6 => imagerotate($img, -90, 0) ?: $img,
            8 => imagerotate($img, 90, 0) ?: $img,
            default => $img,
        };
    }

    private function resizeIfNeeded(GdImage $source, int $srcW, int $srcH, int $maxW): GdImage
    {
        if ($srcW <= $maxW) {
            return $source;
        }

        $ratio = $maxW / $srcW;
        $newW = $maxW;
        $newH = max(1, (int) round($srcH * $ratio));

        $canvas = imagecreatetruecolor($newW, $newH);
        imagealphablending($canvas, false);
        imagesavealpha($canvas, true);
        $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
        imagefilledrectangle($canvas, 0, 0, $newW, $newH, $transparent);
        imagecopyresampled($canvas, $source, 0, 0, 0, 0, $newW, $newH, $srcW, $srcH);

        return $canvas;
    }

    private function uploadErrorMessage(int $code): string
    {
        return match ($code) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Uploaded file exceeds the allowed size limit.',
            UPLOAD_ERR_PARTIAL => 'File upload was interrupted. Please try again.',
            UPLOAD_ERR_NO_FILE => 'No file was selected for upload.',
            default => 'Upload failed due to a server error.',
        };
    }
}
