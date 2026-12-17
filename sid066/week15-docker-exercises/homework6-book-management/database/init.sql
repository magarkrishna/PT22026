-- The MySQL entrypoint runs this file against the database named by MYSQL_DATABASE.
CREATE TABLE IF NOT EXISTS books (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(150) NOT NULL,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    category VARCHAR(80) NOT NULL DEFAULT 'General',
    published_year SMALLINT UNSIGNED NOT NULL,
    status ENUM('available', 'borrowed') NOT NULL DEFAULT 'available',
    borrowed_by VARCHAR(150) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO books (title, author, isbn, category, published_year, status, borrowed_by) VALUES
    ('Clean Code', 'Robert C. Martin', '9780132350884', 'Software Engineering', 2008, 'available', NULL),
    ('The Pragmatic Programmer', 'Andrew Hunt and David Thomas', '9780201616224', 'Software Engineering', 1999, 'borrowed', 'Alice Chen'),
    ('Designing Data-Intensive Applications', 'Martin Kleppmann', '9781449373320', 'Data Systems', 2017, 'available', NULL),
    ('Introduction to Algorithms', 'Thomas H. Cormen et al.', '9780262033848', 'Algorithms', 2009, 'available', NULL),
    ('Python Crash Course', 'Eric Matthes', '9781593279288', 'Programming', 2019, 'borrowed', 'Brian Liu'),
    ('Database System Concepts', 'Abraham Silberschatz et al.', '9780078022159', 'Databases', 2019, 'available', NULL);
