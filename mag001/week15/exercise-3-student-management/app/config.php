<?php
/**
 * Shared bootstrap: session, configuration, DB connection, helpers.
 * Configuration comes from environment variables set in docker-compose.yml.
 */
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

define('DB_HOST', getenv('DB_HOST') ?: 'db');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_NAME', getenv('DB_NAME') ?: 'students_db');
define('DB_USER', getenv('DB_USER') ?: 'student_app');
define('DB_PASS', getenv('DB_PASS') ?: 'apppass123');

/**
 * Returns a single shared PDO connection.
 * Retries while MySQL is still booting, which makes `docker compose up`
 * reliable even if the database takes a few seconds longer than the app.
 */
function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', DB_HOST, DB_PORT, DB_NAME);
    $attempts = 0;
    $lastError = null;

    while ($attempts < 30) {
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
            return $pdo;
        } catch (PDOException $e) {
            $lastError = $e->getMessage();
            $attempts++;
            sleep(2);
        }
    }

    http_response_code(503);
    exit('<h1>Database unavailable</h1><p>' . htmlspecialchars((string) $lastError) . '</p>');
}

/** Escape output. */
function e(string|int|float|null $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

/** Store a one-shot message shown after a redirect. */
function flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

/** Read and clear the one-shot message. */
function take_flash(): ?array
{
    if (empty($_SESSION['flash'])) {
        return null;
    }
    $flash = $_SESSION['flash'];
    unset($_SESSION['flash']);
    return $flash;
}

/** Redirect and stop. */
function redirect(string $path): never
{
    header('Location: ' . $path);
    exit;
}

/** Validate and normalise submitted student data. Returns [data, errors]. */
function validate_student(array $input): array
{
    $data = [
        'student_no' => trim((string) ($input['student_no'] ?? '')),
        'full_name'  => trim((string) ($input['full_name'] ?? '')),
        'email'      => trim((string) ($input['email'] ?? '')),
        'program'    => trim((string) ($input['program'] ?? '')),
        'year_level' => (int) ($input['year_level'] ?? 1),
    ];

    $errors = [];

    if ($data['student_no'] === '' || !preg_match('/^[A-Za-z0-9-]{3,20}$/', $data['student_no'])) {
        $errors['student_no'] = 'Use 3–20 letters, digits or dashes.';
    }
    if (mb_strlen($data['full_name']) < 2) {
        $errors['full_name'] = 'Please enter the full name.';
    }
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Please enter a valid email address.';
    }
    if ($data['program'] === '') {
        $errors['program'] = 'Please enter the program.';
    }
    if ($data['year_level'] < 1 || $data['year_level'] > 6) {
        $errors['year_level'] = 'Year level must be between 1 and 6.';
    }

    return [$data, $errors];
}
