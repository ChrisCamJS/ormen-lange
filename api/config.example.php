<?php
/**
 * Ormen Lange Headless PHP API Configuration (Template)
 * Copy this file to api/config.php and adjust for each client.
 */

return [
    'app' => [
        'name' => 'Ormen Lange Digital',
        'site_url' => 'http://localhost:5173',
        'debug' => false,
    ],

    // Database configuration: 'sqlite' (zero-config default) or 'mysql'
    'db' => [
        'driver' => getenv('DB_DRIVER') ?: 'sqlite',
        'sqlite_path' => __DIR__ . '/data/app.sqlite',
        'mysql' => [
            'host' => getenv('DB_HOST') ?: '127.0.0.1',
            'port' => getenv('DB_PORT') ?: '3306',
            'database' => getenv('DB_NAME') ?: 'ormen_lange',
            'username' => getenv('DB_USER') ?: 'root',
            'password' => getenv('DB_PASS') ?: '',
            'charset' => 'utf8mb4',
        ],
    ],

    // Allowed CORS origins (include Vite dev server and production domain)
    'cors' => [
        'allowed_origins' => [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://localhost:5174',
            'http://127.0.0.1:5174',
            'http://localhost:4173',
            'http://localhost',
            'http://127.0.0.1',
        ],
    ],

    // Session & Security
    'auth' => [
        'session_name' => 'ormen_lange_session',
        'session_lifetime' => 60 * 60 * 24, // 24 hours
        'cookie_secure' => false, // Set to true on HTTPS production
        'max_login_attempts' => 5,
        'lockout_seconds' => 300,
    ],

    // Upload & Automatic Image Optimization
    'uploads' => [
        'dir' => __DIR__ . '/uploads',
        'public_path' => '/api/uploads',
        'max_bytes' => 5 * 1024 * 1024, // 5 MB max input file size
        'max_width' => 1600,
        'thumb_width' => 480,
        'webp_quality' => 82,
        'allowed_mimes' => ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    ],

    // Contact Form & SMTP Reply Mailer
    // Leave 'host' empty to log outgoing replies to api/data/mail.log (demo mode).
    'mail' => [
        'from_email' => getenv('MAIL_FROM') ?: 'hello@ormenlangedigital.example',
        'from_name' => getenv('MAIL_FROM_NAME') ?: 'Ormen Lange Digital',
        'log_path' => __DIR__ . '/data/mail.log',
        'smtp' => [
            'host' => getenv('SMTP_HOST') ?: '',
            'port' => (int) (getenv('SMTP_PORT') ?: 587),
            'encryption' => getenv('SMTP_ENCRYPTION') ?: 'tls', // 'tls', 'ssl', or ''
            'username' => getenv('SMTP_USER') ?: '',
            'password' => getenv('SMTP_PASS') ?: '',
            'timeout' => 15,
        ],
    ],
];
