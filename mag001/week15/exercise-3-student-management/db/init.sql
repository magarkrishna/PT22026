-- ============================================================
-- Exercise 3 — schema + sample data
-- Executed automatically by the MySQL image the first time the
-- data volume is empty.
-- ============================================================
USE students_db;

CREATE TABLE IF NOT EXISTS students (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    student_no  VARCHAR(20)  NOT NULL UNIQUE,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(120) NOT NULL,
    program     VARCHAR(80)  NOT NULL,
    year_level  TINYINT      NOT NULL DEFAULT 1,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO students (student_no, full_name, email, program, year_level) VALUES
  ('2023001', 'Krishna Magar',   'krishnamagar0216@gmail.com', 'Software Engineering', 3),
  ('2023002', 'Aayush Sharma',   'aayush.sharma@example.com',  'Computer Science',     2),
  ('2023003', 'Li Wei',          'liwei@example.com',          'Information Security', 3),
  ('2023004', 'Sita Gurung',     'sita.gurung@example.com',    'Data Science',         1);
