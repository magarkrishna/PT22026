-- The MySQL entrypoint runs this file against the database named by MYSQL_DATABASE.
CREATE TABLE IF NOT EXISTS students (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_no VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL,
    major VARCHAR(100) NOT NULL,
    year TINYINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO students (student_no, full_name, email, major, year) VALUES
    ('2024001', 'Alice Chen', 'alice.chen@example.com', 'Software Engineering', 3),
    ('2024002', 'Brian Liu', 'brian.liu@example.com', 'Computer Science', 2),
    ('2024003', 'Carla Wang', 'carla.wang@example.com', 'Data Science', 4),
    ('2024004', 'David Zhou', 'david.zhou@example.com', 'Software Engineering', 1);
