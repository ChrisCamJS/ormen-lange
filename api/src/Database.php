<?php
/**
 * Database connection & automatic schema initialization.
 * Supports SQLite (default, zero-config) and MySQL via config.php.
 */

class Database
{
    private PDO $pdo;
    private string $driver;

    public function __construct(array $config)
    {
        $this->driver = strtolower($config['db']['driver'] ?? 'sqlite');

        if ($this->driver === 'mysql') {
            $m = $config['db']['mysql'];
            $dsn = sprintf(
                'mysql:host=%s;port=%s;dbname=%s;charset=%s',
                $m['host'],
                $m['port'],
                $m['database'],
                $m['charset'] ?? 'utf8mb4'
            );
            $this->pdo = new PDO($dsn, $m['username'], $m['password'], [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
        } else {
            $this->driver = 'sqlite';
            $path = $config['db']['sqlite_path'];
            $dir = dirname($path);
            if (!is_dir($dir)) {
                mkdir($dir, 0755, true);
            }
            $this->pdo = new PDO('sqlite:' . $path, null, null, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
            $this->pdo->exec('PRAGMA foreign_keys = ON');
            $this->pdo->exec('PRAGMA journal_mode = WAL');
        }

        $this->migrate();
        $this->seed();
    }

    public function pdo(): PDO
    {
        return $this->pdo;
    }

    public function driver(): string
    {
        return $this->driver;
    }

    private function migrate(): void
    {
        if ($this->driver === 'mysql') {
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    username VARCHAR(100) NOT NULL UNIQUE,
                    password_hash VARCHAR(255) NOT NULL,
                    role VARCHAR(32) NOT NULL DEFAULT 'admin',
                    must_change_password TINYINT(1) NOT NULL DEFAULT 1,
                    created_at DATETIME NOT NULL,
                    updated_at DATETIME NOT NULL
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            ");
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS settings (
                    setting_key VARCHAR(100) PRIMARY KEY,
                    setting_value LONGTEXT NOT NULL,
                    updated_at DATETIME NOT NULL
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            ");
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS contact_messages (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(150) NOT NULL,
                    email VARCHAR(200) NOT NULL,
                    subject VARCHAR(255) NOT NULL,
                    message TEXT NOT NULL,
                    status VARCHAR(32) NOT NULL DEFAULT 'new',
                    ip_address VARCHAR(64) NULL,
                    created_at DATETIME NOT NULL
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            ");
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS message_replies (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    message_id INT NOT NULL,
                    subject VARCHAR(255) NOT NULL,
                    body TEXT NOT NULL,
                    sent_via VARCHAR(32) NOT NULL DEFAULT 'log',
                    created_at DATETIME NOT NULL,
                    FOREIGN KEY (message_id) REFERENCES contact_messages(id) ON DELETE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            ");
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS rate_limits (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    scope VARCHAR(64) NOT NULL,
                    ip_address VARCHAR(64) NOT NULL,
                    created_at INT NOT NULL,
                    INDEX idx_scope_ip (scope, ip_address, created_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            ");
        } else {
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'admin',
                    must_change_password INTEGER NOT NULL DEFAULT 1,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
            ");
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS settings (
                    setting_key TEXT PRIMARY KEY,
                    setting_value TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
            ");
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS contact_messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    subject TEXT NOT NULL,
                    message TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'new',
                    ip_address TEXT NULL,
                    created_at TEXT NOT NULL
                );
            ");
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS message_replies (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    message_id INTEGER NOT NULL,
                    subject TEXT NOT NULL,
                    body TEXT NOT NULL,
                    sent_via TEXT NOT NULL DEFAULT 'log',
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (message_id) REFERENCES contact_messages(id) ON DELETE CASCADE
                );
            ");
            $this->pdo->exec("
                CREATE TABLE IF NOT EXISTS rate_limits (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    scope TEXT NOT NULL,
                    ip_address TEXT NOT NULL,
                    created_at INTEGER NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_rate_limits_scope_ip ON rate_limits (scope, ip_address, created_at);
            ");
        }
    }

    private function seed(): void
    {
        $now = gmdate('Y-m-d H:i:s');

        // Seed default admin account if no users exist
        $count = (int) $this->pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        if ($count === 0) {
            $stmt = $this->pdo->prepare(
                'INSERT INTO users (username, password_hash, role, must_change_password, created_at, updated_at)
                 VALUES (?, ?, ?, 1, ?, ?)'
            );
            $stmt->execute([
                'admin',
                password_hash('changeme123', PASSWORD_DEFAULT),
                'admin',
                $now,
                $now,
            ]);
        }

        // Seed default site content if missing
        $hasContent = (int) $this->pdo
            ->query("SELECT COUNT(*) FROM settings WHERE setting_key = 'site_content'")
            ->fetchColumn();
        if ($hasContent === 0) {
            $this->saveSetting('site_content', DefaultContent::get());
        }

        // Seed a sample contact inquiry for demo purposes if empty
        $msgCount = (int) $this->pdo->query('SELECT COUNT(*) FROM contact_messages')->fetchColumn();
        if ($msgCount === 0) {
            $stmt = $this->pdo->prepare(
                'INSERT INTO contact_messages (name, email, subject, message, status, ip_address, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                'Jordan Avery',
                'jordan.avery@example.com',
                'Demo Website Redesign Inquiry',
                'Hi team! We love the speed and dark mode look of your template. Could we schedule a quick call next week to customize it for our upcoming product launch?',
                'new',
                '127.0.0.1',
                $now,
            ]);
        }
    }

    public function getSetting(string $key, mixed $default = null): mixed
    {
        $stmt = $this->pdo->prepare('SELECT setting_value FROM settings WHERE setting_key = ?');
        $stmt->execute([$key]);
        $row = $stmt->fetch();
        if (!$row) {
            return $default;
        }
        $decoded = json_decode($row['setting_value'], true);
        return json_last_error() === JSON_ERROR_NONE ? $decoded : $default;
    }

    public function saveSetting(string $key, mixed $value): void
    {
        $json = json_encode($value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $now = gmdate('Y-m-d H:i:s');

        if ($this->driver === 'mysql') {
            $stmt = $this->pdo->prepare(
                'INSERT INTO settings (setting_key, setting_value, updated_at)
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = VALUES(updated_at)'
            );
            $stmt->execute([$key, $json, $now]);
        } else {
            $stmt = $this->pdo->prepare(
                'INSERT INTO settings (setting_key, setting_value, updated_at)
                 VALUES (?, ?, ?)
                 ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at'
            );
            $stmt->execute([$key, $json, $now]);
        }
    }

    public function isRateLimited(string $scope, string $ip, int $maxAttempts, int $windowSeconds): bool
    {
        $cutoff = time() - $windowSeconds;
        $del = $this->pdo->prepare('DELETE FROM rate_limits WHERE created_at < ?');
        $del->execute([$cutoff]);

        $stmt = $this->pdo->prepare(
            'SELECT COUNT(*) FROM rate_limits WHERE scope = ? AND ip_address = ? AND created_at >= ?'
        );
        $stmt->execute([$scope, $ip, $cutoff]);
        return (int) $stmt->fetchColumn() >= $maxAttempts;
    }

    public function recordRateLimitHit(string $scope, string $ip): void
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO rate_limits (scope, ip_address, created_at) VALUES (?, ?, ?)'
        );
        $stmt->execute([$scope, $ip, time()]);
    }

    public function clearRateLimit(string $scope, string $ip): void
    {
        $stmt = $this->pdo->prepare('DELETE FROM rate_limits WHERE scope = ? AND ip_address = ?');
        $stmt->execute([$scope, $ip]);
    }
}
