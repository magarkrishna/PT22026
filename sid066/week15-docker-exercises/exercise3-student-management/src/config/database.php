<?php
declare(strict_types=1);

/**
 * Return a shared mysqli connection built from environment variables.
 * The host defaults to the Docker Compose service name "db".
 */
function db(): mysqli
{
    static $connection = null;

    if ($connection instanceof mysqli) {
        return $connection;
    }

    $host = getenv('DB_HOST') ?: 'db';
    $port = (int) (getenv('DB_PORT') ?: 3306);
    $user = getenv('DB_USER') ?: 'studentuser';
    $password = getenv('DB_PASSWORD') ?: 'studentpass';
    $name = getenv('DB_NAME') ?: 'student_db';

    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

    try {
        $connection = new mysqli($host, $user, $password, $name, $port);
        $connection->set_charset('utf8mb4');

        // Keep the app working even if the database was created without init.sql.
        $connection->query(
            'CREATE TABLE IF NOT EXISTS students (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                student_no VARCHAR(20) NOT NULL UNIQUE,
                full_name VARCHAR(100) NOT NULL,
                email VARCHAR(120) NOT NULL,
                major VARCHAR(100) NOT NULL,
                year TINYINT UNSIGNED NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
        );
    } catch (mysqli_sql_exception $exception) {
        throw new RuntimeException('Could not connect to the student database.', 0, $exception);
    }

    return $connection;
}
