-- Homework 6 - Course Registration database schema and seed courses
USE course_db;

CREATE TABLE IF NOT EXISTS courses (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    code        VARCHAR(12)  NOT NULL UNIQUE,
    title       VARCHAR(100) NOT NULL,
    credits     TINYINT      NOT NULL DEFAULT 3,
    instructor  VARCHAR(80)  NOT NULL,
    capacity    SMALLINT     NOT NULL DEFAULT 40,
    schedule    VARCHAR(60)  NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registrations (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    student_no    VARCHAR(20)  NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(120) NOT NULL,
    course_id     INT          NOT NULL,
    registered_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reg_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT uq_student_course UNIQUE (student_no, course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO courses (code, title, credits, instructor, capacity, schedule) VALUES
  ('CS101', 'Introduction to Programming',      3, 'Dr. Wang',  40, 'Mon & Wed 10:00'),
  ('CS205', 'Database Systems',                 4, 'Prof. Chen', 35, 'Tue & Thu 14:00'),
  ('CS310', 'Web Application Development',      3, 'Dr. Li',    30, 'Mon & Wed 16:00'),
  ('CS240', 'Computer Networks',                3, 'Dr. Zhang', 35, 'Fri 09:00'),
  ('CS220', 'Data Structures and Algorithms',   4, 'Prof. Liu', 40, 'Tue & Thu 10:00');
