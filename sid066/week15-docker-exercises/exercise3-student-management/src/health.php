<?php
declare(strict_types=1);

/**
 * JSON health endpoint used to prove that the PHP container can reach MySQL.
 * Example: http://localhost:8082/health.php
 */

header('Content-Type: application/json; charset=utf-8');

try {
    require_once __DIR__ . '/config/database.php';

    $connection = db();
    $result = $connection->query('SELECT COUNT(*) AS student_count FROM students')->fetch_assoc();

    echo json_encode(
        [
            'status' => 'ok',
            'service' => 'student-management-app',
            'database' => 'connected',
            'database_host' => getenv('DB_HOST') ?: 'db',
            'database_name' => getenv('DB_NAME') ?: 'student_db',
            'student_count' => (int) $result['student_count'],
            'timestamp' => date(DATE_ATOM),
        ],
        JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES
    );
} catch (Throwable $exception) {
    http_response_code(500);
    echo json_encode(
        [
            'status' => 'error',
            'database' => 'disconnected',
            'message' => 'Could not reach the database.',
        ],
        JSON_PRETTY_PRINT
    );
}
