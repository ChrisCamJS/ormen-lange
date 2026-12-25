<?php
/**
 * Zero-dependency SMTP mailer with STARTTLS / SSL support.
 * Automatically falls back to writing outgoing replies to api/data/mail.log
 * when SMTP host is not configured (great for local demos).
 */

class Mailer
{
    private array $config;

    public function __construct(array $config)
    {
        $this->config = $config['mail'] ?? [];
    }

    public function send(string $toEmail, string $toName, string $subject, string $body): array
    {
        $fromEmail = $this->config['from_email'] ?? 'noreply@example.com';
        $fromName = $this->config['from_name'] ?? 'Website Admin';
        $smtp = $this->config['smtp'] ?? [];
        $host = trim((string) ($smtp['host'] ?? ''));

        if ($host === '') {
            return $this->logFallback($fromEmail, $fromName, $toEmail, $toName, $subject, $body);
        }

        try {
            $this->sendSmtp($host, $smtp, $fromEmail, $fromName, $toEmail, $toName, $subject, $body);
            return ['ok' => true, 'sentVia' => 'smtp'];
        } catch (Throwable $e) {
            error_log('SMTP send failed: ' . $e->getMessage());
            $logged = $this->logFallback($fromEmail, $fromName, $toEmail, $toName, $subject, $body, $e->getMessage());
            return [
                'ok' => $logged['ok'],
                'sentVia' => 'log',
                'warning' => 'SMTP failed (' . $e->getMessage() . '); message was saved to mail.log instead.',
            ];
        }
    }

    private function logFallback(
        string $fromEmail,
        string $fromName,
        string $toEmail,
        string $toName,
        string $subject,
        string $body,
        ?string $error = null
    ): array {
        $logPath = $this->config['log_path'] ?? dirname(__DIR__) . '/data/mail.log';
        $dir = dirname($logPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $entry = sprintf(
            "[%s] MODE=LOG%s\nFrom: %s <%s>\nTo: %s <%s>\nSubject: %s\n\n%s\n%s\n\n",
            gmdate('Y-m-d H:i:s \U\T\C'),
            $error ? " (SMTP_ERROR: {$error})" : ' (SMTP not configured)',
            $fromName,
            $fromEmail,
            $toName,
            $toEmail,
            $subject,
            $body,
            str_repeat('-', 60)
        );

        file_put_contents($logPath, $entry, FILE_APPEND | LOCK_EX);
        return ['ok' => true, 'sentVia' => 'log'];
    }

    private function sendSmtp(
        string $host,
        array $smtp,
        string $fromEmail,
        string $fromName,
        string $toEmail,
        string $toName,
        string $subject,
        string $body
    ): void {
        $port = (int) ($smtp['port'] ?? 587);
        $encryption = strtolower((string) ($smtp['encryption'] ?? 'tls'));
        $username = (string) ($smtp['username'] ?? '');
        $password = (string) ($smtp['password'] ?? '');
        $timeout = (int) ($smtp['timeout'] ?? 15);

        $remote = ($encryption === 'ssl' ? 'ssl://' : '') . $host . ':' . $port;
        $socket = @stream_socket_client($remote, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT);
        if (!$socket) {
            throw new RuntimeException("Could not connect to {$remote}: {$errstr} ({$errno})");
        }
        stream_set_timeout($socket, $timeout);

        $this->expect($socket, 220);
        $ehloHost = gethostname() ?: 'localhost';
        $this->command($socket, "EHLO {$ehloHost}", 250);

        if ($encryption === 'tls') {
            $this->command($socket, 'STARTTLS', 220);
            if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('Failed to enable TLS encryption.');
            }
            $this->command($socket, "EHLO {$ehloHost}", 250);
        }

        if ($username !== '') {
            $this->command($socket, 'AUTH LOGIN', 334);
            $this->command($socket, base64_encode($username), 334);
            $this->command($socket, base64_encode($password), 235);
        }

        $this->command($socket, "MAIL FROM:<{$fromEmail}>", 250);
        $this->command($socket, "RCPT TO:<{$toEmail}>", [250, 251]);
        $this->command($socket, 'DATA', 354);

        $headers = [
            'Date: ' . date('r'),
            'From: ' . $this->encodeAddress($fromName, $fromEmail),
            'To: ' . $this->encodeAddress($toName, $toEmail),
            'Subject: ' . $this->encodeHeader($subject),
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
        ];

        $normalizedBody = preg_replace('/^\./m', '..', str_replace(["\r\n", "\r"], "\n", $body));
        $payload = implode("\r\n", $headers) . "\r\n\r\n" . str_replace("\n", "\r\n", $normalizedBody) . "\r\n.";
        fwrite($socket, $payload . "\r\n");
        $this->expect($socket, 250);

        fwrite($socket, "QUIT\r\n");
        fclose($socket);
    }

    private function command($socket, string $cmd, int|array $expected): string
    {
        fwrite($socket, $cmd . "\r\n");
        return $this->expect($socket, $expected);
    }

    private function expect($socket, int|array $expected): string
    {
        $codes = is_array($expected) ? $expected : [$expected];
        $response = '';
        while (($line = fgets($socket, 515)) !== false) {
            $response .= $line;
            if (isset($line[3]) && $line[3] === ' ') {
                break;
            }
        }
        $code = (int) substr($response, 0, 3);
        if (!in_array($code, $codes, true)) {
            throw new RuntimeException('Unexpected SMTP response: ' . trim($response));
        }
        return $response;
    }

    private function encodeHeader(string $text): string
    {
        return '=?UTF-8?B?' . base64_encode($text) . '?=';
    }

    private function encodeAddress(string $name, string $email): string
    {
        $cleanName = str_replace(["\r", "\n"], '', $name);
        $cleanEmail = str_replace(["\r", "\n"], '', $email);
        return $cleanName !== '' ? $this->encodeHeader($cleanName) . " <{$cleanEmail}>" : "<{$cleanEmail}>";
    }
}
