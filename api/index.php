<?php
/**
 * Ormen Lange Headless PHP 8.2 API Front Controller.
 */

declare(strict_types=1);

$configPath = __DIR__ . '/config.php';
$config = is_file($configPath)
    ? require $configPath
    : require __DIR__ . '/config.example.php';

if (!empty($config['app']['debug'])) {
    ini_set('display_errors', '1');
    error_reporting(E_ALL);
} else {
    ini_set('display_errors', '0');
    error_reporting(E_ALL);
}

// CORS headers
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = $config['cors']['allowed_origins'] ?? [];
if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
    header('Vary: Origin');
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/src/DefaultContent.php';
require_once __DIR__ . '/src/Database.php';
require_once __DIR__ . '/src/Auth.php';
require_once __DIR__ . '/src/ImageOptimizer.php';
require_once __DIR__ . '/src/Mailer.php';
require_once __DIR__ . '/src/Router.php';

function jsonResponse(mixed $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function clientIp(): string
{
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

function requireAdmin(Auth $auth, bool $checkCsrf = false): array
{
    $user = $auth->currentUser();
    if (!$user) {
        jsonResponse(['error' => 'Authentication required.'], 401);
    }
    if ($checkCsrf && !$auth->verifyCsrf()) {
        jsonResponse(['error' => 'Invalid CSRF token. Please refresh and try again.'], 403);
    }
    return $user;
}

try {
    $db = new Database($config);
    $auth = new Auth($db, $config);
    $optimizer = new ImageOptimizer($config);
    $mailer = new Mailer($config);
} catch (Throwable $e) {
    error_log('API bootstrap error: ' . $e->getMessage());
    jsonResponse(['error' => 'Database or API initialization failed.'], 500);
}

// Normalize request path relative to /api
$requestUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$scriptDir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
$path = $requestUri;
if ($scriptDir !== '' && $scriptDir !== '/' && str_starts_with($path, $scriptDir)) {
    $path = substr($path, strlen($scriptDir));
}
if (str_starts_with($path, '/index.php')) {
    $path = substr($path, strlen('/index.php'));
}
$path = '/' . trim($path, '/');

$router = new Router();

// --- Public endpoints ---

$router->add('GET', '/health', function () use ($db, $config) {
    jsonResponse([
        'ok' => true,
        'driver' => $db->driver(),
        'smtpConfigured' => trim((string) ($config['mail']['smtp']['host'] ?? '')) !== '',
        'uploadMaxBytes' => (int) ($config['uploads']['max_bytes'] ?? 5 * 1024 * 1024),
        'timestamp' => gmdate('c'),
    ]);
});

$router->add('GET', '/content', function () use ($db, $config) {
    $content = $db->getSetting('site_content', DefaultContent::get());
    $content['uploadConfig'] = [
        'maxBytes' => (int) ($config['uploads']['max_bytes'] ?? 5 * 1024 * 1024),
        'maxWidth' => (int) ($config['uploads']['max_width'] ?? 1600),
        'webpQuality' => (int) ($config['uploads']['webp_quality'] ?? 82),
    ];
    jsonResponse($content);
});

$router->add('POST', '/contact', function () use ($db) {
    $ip = clientIp();
    if ($db->isRateLimited('contact', $ip, 5, 600)) {
        jsonResponse(['error' => 'Too many submissions. Please try again in a few minutes.'], 429);
    }

    $body = readJsonBody();

    // Honeypot check (bots fill hidden 'website' field)
    if (!empty($body['website'])) {
        jsonResponse(['ok' => true, 'message' => 'Thank you for your message!'], 201);
    }

    $name = trim((string) ($body['name'] ?? ''));
    $email = trim((string) ($body['email'] ?? ''));
    $subject = trim((string) ($body['subject'] ?? 'General Inquiry'));
    $message = trim((string) ($body['message'] ?? ''));

    if (strlen($name) < 2 || strlen($name) > 120) {
        jsonResponse(['error' => 'Please enter your name (2–120 characters).'], 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['error' => 'Please enter a valid email address.'], 422);
    }
    if (strlen($subject) < 2 || strlen($subject) > 200) {
        jsonResponse(['error' => 'Please enter a short subject line.'], 422);
    }
    if (strlen($message) < 10 || strlen($message) > 5000) {
        jsonResponse(['error' => 'Message must be between 10 and 5,000 characters.'], 422);
    }

    $stmt = $db->pdo()->prepare(
        'INSERT INTO contact_messages (name, email, subject, message, status, ip_address, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([$name, $email, $subject, $message, 'new', $ip, gmdate('Y-m-d H:i:s')]);
    $db->recordRateLimitHit('contact', $ip);

    jsonResponse([
        'ok' => true,
        'id' => (int) $db->pdo()->lastInsertId(),
        'message' => 'Your message has been sent! We will get back to you soon.',
    ], 201);
});

$router->add('GET', '/sitemap.xml', function () use ($db, $config) {
    $content = $db->getSetting('site_content', DefaultContent::get());
    $baseUrl = rtrim((string) ($content['seo']['siteUrl'] ?? $config['app']['site_url'] ?? 'https://www.yourdomain.com'), '/');
    $lastmod = gmdate('Y-m-d');

    $pages = [
        ['loc' => '/', 'priority' => '1.0', 'changefreq' => 'weekly'],
        ['loc' => '/about', 'priority' => '0.8', 'changefreq' => 'monthly'],
        ['loc' => '/contact', 'priority' => '0.8', 'changefreq' => 'monthly'],
        ['loc' => '/sitemap', 'priority' => '0.4', 'changefreq' => 'monthly'],
    ];

    header('Content-Type: application/xml; charset=UTF-8');
    echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
    echo "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
    foreach ($pages as $p) {
        $loc = htmlspecialchars($baseUrl . $p['loc'], ENT_XML1 | ENT_QUOTES, 'UTF-8');
        echo "  <url>\n";
        echo "    <loc>{$loc}</loc>\n";
        echo "    <lastmod>{$lastmod}</lastmod>\n";
        echo "    <changefreq>{$p['changefreq']}</changefreq>\n";
        echo "    <priority>{$p['priority']}</priority>\n";
        echo "  </url>\n";
    }
    echo "</urlset>\n";
    exit;
});

// --- Auth endpoints ---

$router->add('POST', '/auth/login', function () use ($auth) {
    $body = readJsonBody();
    $username = (string) ($body['username'] ?? '');
    $password = (string) ($body['password'] ?? '');

    if ($username === '' || $password === '') {
        jsonResponse(['error' => 'Username and password are required.'], 422);
    }

    $result = $auth->login($username, $password, clientIp());
    if (!$result['ok']) {
        jsonResponse(['error' => $result['error']], $result['status'] ?? 401);
    }

    jsonResponse([
        'ok' => true,
        'user' => $result['user'],
        'csrfToken' => $result['csrfToken'],
    ]);
});

$router->add('POST', '/auth/logout', function () use ($auth) {
    $auth->logout();
    jsonResponse(['ok' => true]);
});

$router->add('GET', '/auth/me', function () use ($auth) {
    $user = $auth->currentUser();
    if (!$user) {
        jsonResponse(['authenticated' => false, 'user' => null, 'csrfToken' => $auth->csrfToken()]);
    }
    jsonResponse(['authenticated' => true, 'user' => $user, 'csrfToken' => $auth->csrfToken()]);
});

// --- Protected Admin endpoints ---

$router->add('PUT', '/admin/content', function () use ($auth, $db) {
    requireAdmin($auth, true);
    $body = readJsonBody();
    $existing = $db->getSetting('site_content', DefaultContent::get());

    $allowedSections = ['brand', 'seo', 'home', 'about', 'contact', 'images'];
    foreach ($allowedSections as $section) {
        if (array_key_exists($section, $body) && is_array($body[$section])) {
            $existing[$section] = $body[$section];
        }
    }

    $db->saveSetting('site_content', $existing);
    jsonResponse(['ok' => true, 'content' => $existing]);
});

$router->add('PUT', '/admin/theme', function () use ($auth, $db) {
    requireAdmin($auth, true);
    $body = readJsonBody();
    $existing = $db->getSetting('site_content', DefaultContent::get());

    foreach (['light', 'dark'] as $mode) {
        if (isset($body[$mode]) && is_array($body[$mode])) {
            foreach ($body[$mode] as $token => $val) {
                if (is_string($val) && preg_match('/^#[0-9a-fA-F]{6}$/', $val)) {
                    $existing['theme'][$mode][$token] = $val;
                }
            }
        }
    }

    $db->saveSetting('site_content', $existing);
    jsonResponse(['ok' => true, 'theme' => $existing['theme']]);
});

$router->add('PUT', '/admin/account', function () use ($auth) {
    $user = requireAdmin($auth, true);
    $body = readJsonBody();

    $currentPassword = (string) ($body['currentPassword'] ?? '');
    $newUsername = isset($body['username']) ? (string) $body['username'] : null;
    $newPassword = isset($body['newPassword']) ? (string) $body['newPassword'] : null;

    $result = $auth->updateAccount((int) $user['id'], $currentPassword, $newUsername, $newPassword);
    if (!$result['ok']) {
        jsonResponse(['error' => $result['error']], $result['status'] ?? 400);
    }

    jsonResponse(['ok' => true, 'user' => $result['user']]);
});

$router->add('POST', '/admin/images', function () use ($auth, $db, $optimizer) {
    requireAdmin($auth, true);
    if (!isset($_FILES['image'])) {
        jsonResponse(['error' => 'No image file provided (expected field name "image").'], 400);
    }

    $result = $optimizer->processUpload($_FILES['image']);
    if (!$result['ok']) {
        jsonResponse(['error' => $result['error']], $result['status'] ?? 400);
    }

    $image = $result['image'];
    if (!empty($_POST['alt'])) {
        $image['alt'] = trim((string) $_POST['alt']);
    }
    if (!empty($_POST['caption'])) {
        $image['caption'] = trim((string) $_POST['caption']);
    }

    $content = $db->getSetting('site_content', DefaultContent::get());
    $content['images'] = array_values($content['images'] ?? []);
    array_unshift($content['images'], $image);
    $db->saveSetting('site_content', $content);

    jsonResponse(['ok' => true, 'image' => $image, 'images' => $content['images']], 201);
});

$router->add('DELETE', '/admin/images/:id', function (array $params) use ($auth, $db, $optimizer) {
    requireAdmin($auth, true);
    $id = $params['id'] ?? '';
    $content = $db->getSetting('site_content', DefaultContent::get());
    $images = $content['images'] ?? [];

    $remaining = [];
    $deleted = null;
    foreach ($images as $img) {
        if (($img['id'] ?? '') === $id) {
            $deleted = $img;
        } else {
            $remaining[] = $img;
        }
    }

    if (!$deleted) {
        jsonResponse(['error' => 'Image not found.'], 404);
    }

    $optimizer->deleteFiles($deleted);
    $content['images'] = array_values($remaining);
    if (($content['home']['heroImage'] ?? '') === ($deleted['url'] ?? '')) {
        $content['home']['heroImage'] = '';
    }
    $db->saveSetting('site_content', $content);

    jsonResponse(['ok' => true, 'images' => $content['images']]);
});

$router->add('GET', '/admin/messages', function () use ($auth, $db) {
    requireAdmin($auth);
    $status = trim((string) ($_GET['status'] ?? ''));
    $search = trim((string) ($_GET['q'] ?? ''));

    $sql = 'SELECT * FROM contact_messages WHERE 1=1';
    $args = [];

    if ($status !== '' && $status !== 'all') {
        $sql .= ' AND status = ?';
        $args[] = $status;
    }
    if ($search !== '') {
        $sql .= ' AND (name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)';
        $like = '%' . $search . '%';
        array_push($args, $like, $like, $like, $like);
    }
    $sql .= ' ORDER BY created_at DESC, id DESC';

    $stmt = $db->pdo()->prepare($sql);
    $stmt->execute($args);
    $messages = $stmt->fetchAll();

    // Attach replies to each message
    $replyStmt = $db->pdo()->prepare('SELECT * FROM message_replies WHERE message_id = ? ORDER BY created_at ASC');
    foreach ($messages as &$msg) {
        $replyStmt->execute([(int) $msg['id']]);
        $msg['replies'] = $replyStmt->fetchAll();
    }

    jsonResponse(['ok' => true, 'messages' => $messages]);
});

$router->add('PATCH', '/admin/messages/:id', function (array $params) use ($auth, $db) {
    requireAdmin($auth, true);
    $id = (int) ($params['id'] ?? 0);
    $body = readJsonBody();
    $status = (string) ($body['status'] ?? '');
    $allowed = ['new', 'read', 'replied', 'archived'];

    if (!in_array($status, $allowed, true)) {
        jsonResponse(['error' => 'Invalid status.'], 422);
    }

    $stmt = $db->pdo()->prepare('UPDATE contact_messages SET status = ? WHERE id = ?');
    $stmt->execute([$status, $id]);

    jsonResponse(['ok' => true, 'id' => $id, 'status' => $status]);
});

$router->add('POST', '/admin/messages/:id/reply', function (array $params) use ($auth, $db, $mailer) {
    requireAdmin($auth, true);
    $id = (int) ($params['id'] ?? 0);
    $body = readJsonBody();

    $stmt = $db->pdo()->prepare('SELECT * FROM contact_messages WHERE id = ?');
    $stmt->execute([$id]);
    $msg = $stmt->fetch();
    if (!$msg) {
        jsonResponse(['error' => 'Message not found.'], 404);
    }

    $subject = trim((string) ($body['subject'] ?? ('Re: ' . $msg['subject'])));
    $replyBody = trim((string) ($body['body'] ?? ''));
    if (strlen($replyBody) < 2) {
        jsonResponse(['error' => 'Reply message cannot be empty.'], 422);
    }

    $sendResult = $mailer->send($msg['email'], $msg['name'], $subject, $replyBody);
    $now = gmdate('Y-m-d H:i:s');

    $ins = $db->pdo()->prepare(
        'INSERT INTO message_replies (message_id, subject, body, sent_via, created_at)
         VALUES (?, ?, ?, ?, ?)'
    );
    $ins->execute([$id, $subject, $replyBody, $sendResult['sentVia'] ?? 'log', $now]);

    $upd = $db->pdo()->prepare('UPDATE contact_messages SET status = ? WHERE id = ?');
    $upd->execute(['replied', $id]);

    jsonResponse([
        'ok' => true,
        'sentVia' => $sendResult['sentVia'] ?? 'log',
        'warning' => $sendResult['warning'] ?? null,
        'reply' => [
            'id' => (int) $db->pdo()->lastInsertId(),
            'message_id' => $id,
            'subject' => $subject,
            'body' => $replyBody,
            'sent_via' => $sendResult['sentVia'] ?? 'log',
            'created_at' => $now,
        ],
    ]);
});

$router->add('DELETE', '/admin/messages/:id', function (array $params) use ($auth, $db) {
    requireAdmin($auth, true);
    $id = (int) ($params['id'] ?? 0);
    $stmt = $db->pdo()->prepare('DELETE FROM contact_messages WHERE id = ?');
    $stmt->execute([$id]);
    jsonResponse(['ok' => true, 'deletedId' => $id]);
});

$router->add('POST', '/admin/reset-demo', function () use ($auth, $db) {
    requireAdmin($auth, true);
    $existing = $db->getSetting('site_content', DefaultContent::get());
    $fresh = DefaultContent::get();
    $fresh['images'] = $existing['images'] ?? [];
    $db->saveSetting('site_content', $fresh);
    jsonResponse(['ok' => true, 'content' => $fresh]);
});

$router->dispatch($_SERVER['REQUEST_METHOD'], $path);
