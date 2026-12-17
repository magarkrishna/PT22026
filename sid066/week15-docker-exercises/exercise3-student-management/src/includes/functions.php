<?php
declare(strict_types=1);

session_start();

require_once __DIR__ . '/../config/database.php';

set_exception_handler(static function (Throwable $exception): void {
    error_log((string) $exception);
    http_response_code(500);
    header('Content-Type: text/html; charset=utf-8');
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<title>Service unavailable</title></head><body style="font-family:system-ui;padding:40px;">'
        . '<h1>Service temporarily unavailable</h1>'
        . '<p>The application could not reach its database. Please check the container logs and try again.</p>'
        . '<p><a href="index.php">Back to students</a></p></body></html>';
});

/** Escape output for HTML. */
function e(?string $value): string
{
    return htmlspecialchars($value ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Create (once per session) and return the CSRF token. */
function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['csrf_token'];
}

/** Hidden input carrying the CSRF token. */
function csrf_field(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

/** Stop the request when the submitted CSRF token is missing or wrong. */
function verify_csrf(): void
{
    $submitted = $_POST['csrf_token'] ?? '';
    if (!is_string($submitted) || !hash_equals(csrf_token(), $submitted)) {
        http_response_code(419);
        exit('Session expired. Please go back, reload the page, and submit the form again.');
    }
}

/** Store a one-time message for the next page. */
function flash(string $type, string $message): void
{
    $_SESSION['flash'][] = ['type' => $type, 'message' => $message];
}

/** Read and remove all queued flash messages. */
function take_flashes(): array
{
    $messages = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);

    return $messages;
}

/** Redirect to a relative page and stop. */
function redirect(string $location): void
{
    header('Location: ' . $location);
    exit;
}

/**
 * Validate student form input.
 *
 * @return array{data: array<string, string>, errors: array<string, string>}
 */
function validate_student(array $input): array
{
    $data = [
        'student_no' => trim((string) ($input['student_no'] ?? '')),
        'full_name' => trim((string) ($input['full_name'] ?? '')),
        'email' => trim((string) ($input['email'] ?? '')),
        'major' => trim((string) ($input['major'] ?? '')),
        'year' => trim((string) ($input['year'] ?? '')),
    ];

    $errors = [];

    if ($data['student_no'] === '') {
        $errors['student_no'] = 'Student number is required.';
    } elseif (!preg_match('/^[A-Za-z0-9-]{3,20}$/', $data['student_no'])) {
        $errors['student_no'] = 'Use 3-20 letters, digits, or hyphens.';
    }

    if ($data['full_name'] === '') {
        $errors['full_name'] = 'Full name is required.';
    } elseif (strlen($data['full_name']) > 255) {
        $errors['full_name'] = 'Full name is too long.';
    }

    if ($data['email'] === '') {
        $errors['email'] = 'Email is required.';
    } elseif (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Enter a valid email address.';
    } elseif (strlen($data['email']) > 255) {
        $errors['email'] = 'Email is too long.';
    }

    if ($data['major'] === '') {
        $errors['major'] = 'Major is required.';
    } elseif (strlen($data['major']) > 255) {
        $errors['major'] = 'Major is too long.';
    }

    if (!in_array($data['year'], ['1', '2', '3', '4'], true)) {
        $errors['year'] = 'Choose a year between 1 and 4.';
    }

    return ['data' => $data, 'errors' => $errors];
}

/** Fetch one student or null when the id does not exist. */
function find_student(int $id): ?array
{
    $statement = db()->prepare('SELECT * FROM students WHERE id = ? LIMIT 1');
    $statement->bind_param('i', $id);
    $statement->execute();
    $student = $statement->get_result()->fetch_assoc();

    return $student ?: null;
}
