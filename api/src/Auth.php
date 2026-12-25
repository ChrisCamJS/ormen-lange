<?php
/**
 * Session-based Auth with CSRF protection and IP rate limiting.
 */

class Auth
{
    private Database $db;
    private array $config;

    public function __construct(Database $db, array $config)
    {
        $this->db = $db;
        $this->config = $config['auth'] ?? [];
        $this->startSession();
    }

    private function startSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        $name = $this->config['session_name'] ?? 'ormen_lange_session';
        $lifetime = (int) ($this->config['session_lifetime'] ?? 86400);
        $secure = (bool) ($this->config['cookie_secure'] ?? false);

        session_name($name);
        session_set_cookie_params([
            'lifetime' => $lifetime,
            'path' => '/',
            'domain' => '',
            'secure' => $secure,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();

        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
    }

    public function csrfToken(): string
    {
        return (string) ($_SESSION['csrf_token'] ?? '');
    }

    public function verifyCsrf(): bool
    {
        $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        $expected = $this->csrfToken();
        return $provided !== '' && $expected !== '' && hash_equals($expected, $provided);
    }

    public function currentUser(): ?array
    {
        if (empty($_SESSION['user_id'])) {
            return null;
        }

        $stmt = $this->db->pdo()->prepare(
            'SELECT id, username, role, must_change_password, created_at, updated_at FROM users WHERE id = ?'
        );
        $stmt->execute([(int) $_SESSION['user_id']]);
        $user = $stmt->fetch();
        if (!$user) {
            return null;
        }

        $user['must_change_password'] = (bool) $user['must_change_password'];
        return $user;
    }

    public function login(string $username, string $password, string $ip): array
    {
        $max = (int) ($this->config['max_login_attempts'] ?? 5);
        $lockout = (int) ($this->config['lockout_seconds'] ?? 300);

        if ($this->db->isRateLimited('login', $ip, $max, $lockout)) {
            return [
                'ok' => false,
                'status' => 429,
                'error' => 'Too many login attempts. Please wait a few minutes and try again.',
            ];
        }

        $stmt = $this->db->pdo()->prepare('SELECT * FROM users WHERE username = ? LIMIT 1');
        $stmt->execute([trim($username)]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            $this->db->recordRateLimitHit('login', $ip);
            return [
                'ok' => false,
                'status' => 401,
                'error' => 'Invalid username or password.',
            ];
        }

        $this->db->clearRateLimit('login', $ip);
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int) $user['id'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

        return [
            'ok' => true,
            'user' => [
                'id' => (int) $user['id'],
                'username' => $user['username'],
                'role' => $user['role'],
                'must_change_password' => (bool) $user['must_change_password'],
            ],
            'csrfToken' => $_SESSION['csrf_token'],
        ];
    }

    public function logout(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
        }
        session_destroy();
    }

    public function updateAccount(int $userId, string $currentPassword, ?string $newUsername, ?string $newPassword): array
    {
        $stmt = $this->db->pdo()->prepare('SELECT * FROM users WHERE id = ?');
        $stmt->execute([$userId]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($currentPassword, $user['password_hash'])) {
            return ['ok' => false, 'status' => 401, 'error' => 'Current password is incorrect.'];
        }

        $username = $newUsername !== null && trim($newUsername) !== ''
            ? trim($newUsername)
            : $user['username'];

        if (strlen($username) < 3 || strlen($username) > 50 || !preg_match('/^[a-zA-Z0-9._-]+$/', $username)) {
            return ['ok' => false, 'status' => 422, 'error' => 'Username must be 3–50 characters (letters, numbers, ., _, -).'];
        }

        if ($username !== $user['username']) {
            $dup = $this->db->pdo()->prepare('SELECT id FROM users WHERE username = ? AND id != ?');
            $dup->execute([$username, $userId]);
            if ($dup->fetch()) {
                return ['ok' => false, 'status' => 409, 'error' => 'That username is already taken.'];
            }
        }

        $passwordHash = $user['password_hash'];
        $mustChange = (int) $user['must_change_password'];

        if ($newPassword !== null && $newPassword !== '') {
            if (strlen($newPassword) < 8) {
                return ['ok' => false, 'status' => 422, 'error' => 'New password must be at least 8 characters long.'];
            }
            $passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);
            $mustChange = 0;
        }

        $update = $this->db->pdo()->prepare(
            'UPDATE users SET username = ?, password_hash = ?, must_change_password = ?, updated_at = ? WHERE id = ?'
        );
        $update->execute([$username, $passwordHash, $mustChange, gmdate('Y-m-d H:i:s'), $userId]);

        return [
            'ok' => true,
            'user' => [
                'id' => $userId,
                'username' => $username,
                'role' => $user['role'],
                'must_change_password' => (bool) $mustChange,
            ],
        ];
    }
}
