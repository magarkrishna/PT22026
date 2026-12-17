"use strict";

const express = require("express");
const mysql = require("mysql2/promise");

const PORT = Number(process.env.PORT || 3000);
const DB_HOST = process.env.DB_HOST || "db";
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || "libraryuser";
const DB_PASSWORD = process.env.DB_PASSWORD || "librarypass";
const DB_NAME = process.env.DB_NAME || "library_db";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

// Simple request log so "docker compose logs backend" is useful.
app.use((request, response, next) => {
  const startedAt = Date.now();
  response.on("finish", () => {
    console.log(
      `${new Date().toISOString()} ${request.method} ${request.originalUrl} ` +
        `${response.statusCode} ${Date.now() - startedAt}ms`
    );
  });
  next();
});

const pool = mysql.createPool({
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
});

const BOOK_COLUMNS = `id, title, author, isbn, category, published_year,
  status, borrowed_by, created_at, updated_at`;

const wrap = (handler) => (request, response, next) => {
  try {
    Promise.resolve(handler(request, response, next)).catch(next);
  } catch (error) {
    next(error);
  }
};

const asyncDelay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function ensureSchema() {
  await pool.query(`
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function waitForDatabase(attempts = 30, delayMilliseconds = 2000) {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const connection = await pool.getConnection();
      await connection.ping();
      connection.release();
      return;
    } catch (error) {
      lastError = error;
      console.error(
        `Database not ready (attempt ${attempt}/${attempts}): ${error.message}`
      );
      await asyncDelay(delayMilliseconds);
    }
  }

  throw new Error(`Could not connect to MySQL after ${attempts} attempts: ${lastError.message}`);
}

function integerId(rawValue) {
  if (!/^\d+$/.test(String(rawValue))) return null;
  const value = Number(rawValue);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

function normalizeBook(payload) {
  const errors = {};
  const title = String(payload.title ?? "").trim();
  const author = String(payload.author ?? "").trim();
  const rawIsbn = String(payload.isbn ?? "").trim();
  const isbn = rawIsbn.replace(/[-\s]/g, "");
  const category = String(payload.category ?? "").trim() || "General";
  const rawYear = String(payload.published_year ?? "").trim();
  const status = String(payload.status ?? "").trim();
  const borrowedBy = String(payload.borrowed_by ?? "").trim();

  if (!title) errors.title = "Title is required.";
  else if (title.length > 200) errors.title = "Title must be 200 characters or fewer.";

  if (!author) errors.author = "Author is required.";
  else if (author.length > 150) errors.author = "Author must be 150 characters or fewer.";

  if (!isbn) {
    errors.isbn = "ISBN is required.";
  } else if (!/^(?:\d{9}[\dXx]|\d{13})$/.test(isbn)) {
    errors.isbn = "ISBN must contain 10 or 13 digits (hyphens are allowed).";
  }

  if (category.length > 80) errors.category = "Category must be 80 characters or fewer.";

  const year = Number(rawYear);
  const currentYear = new Date().getFullYear();
  if (!rawYear || !Number.isInteger(year)) {
    errors.published_year = "Published year must be a whole number.";
  } else if (year < 1000 || year > currentYear + 1) {
    errors.published_year = `Published year must be between 1000 and ${currentYear + 1}.`;
  }

  if (status !== "available" && status !== "borrowed") {
    errors.status = "Status must be 'available' or 'borrowed'.";
  }

  if (borrowedBy.length > 150) {
    errors.borrowed_by = "Borrower name must be 150 characters or fewer.";
  } else if (status === "borrowed" && !borrowedBy) {
    errors.borrowed_by = "Enter who borrowed the book.";
  }

  const value = {
    title,
    author,
    isbn,
    category,
    published_year: year,
    status,
    borrowed_by: status === "borrowed" ? borrowedBy : null,
  };

  return { value, errors };
}

// ---------- Routes ----------

app.get(
  "/api/health",
  wrap(async (request, response) => {
    await pool.query("SELECT 1");
    response.json({
      status: "ok",
      service: "book-management-backend",
      database: "connected",
    });
  })
);

app.get(
  "/api/stats",
  wrap(async (request, response) => {
    const [rows] = await pool.query(
      `SELECT
         COUNT(*) AS total,
         COALESCE(SUM(status = 'available'), 0) AS available,
         COALESCE(SUM(status = 'borrowed'), 0) AS borrowed,
         COUNT(DISTINCT category) AS categories
       FROM books`
    );
    const row = rows[0] || {};
    response.json({
      total: Number(row.total || 0),
      available: Number(row.available || 0),
      borrowed: Number(row.borrowed || 0),
      categories: Number(row.categories || 0),
    });
  })
);

app.get(
  "/api/books",
  wrap(async (request, response) => {
    const search = String(request.query.q ?? "").trim();
    const status = String(request.query.status ?? "").trim();
    const conditions = [];
    const parameters = [];

    if (search) {
      conditions.push(
        "(title LIKE ? OR author LIKE ? OR isbn LIKE ? OR category LIKE ?)"
      );
      const pattern = `%${search}%`;
      parameters.push(pattern, pattern, pattern, pattern);
    }

    if (status === "available" || status === "borrowed") {
      conditions.push("status = ?");
      parameters.push(status);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await pool.query(
      `SELECT ${BOOK_COLUMNS} FROM books ${where} ORDER BY created_at DESC, id DESC`,
      parameters
    );

    response.json({ books: rows, count: rows.length });
  })
);

app.get(
  "/api/books/:id",
  wrap(async (request, response) => {
    const id = integerId(request.params.id);
    if (!id) return response.status(400).json({ error: "Invalid book id." });

    const [rows] = await pool.query(
      `SELECT ${BOOK_COLUMNS} FROM books WHERE id = ?`,
      [id]
    );
    if (rows.length === 0) return response.status(404).json({ error: "Book not found." });

    return response.json({ book: rows[0] });
  })
);

app.post(
  "/api/books",
  wrap(async (request, response) => {
    const { value, errors } = normalizeBook(request.body || {});
    if (Object.keys(errors).length > 0) {
      return response.status(400).json({ error: "Validation failed.", details: errors });
    }

    try {
      const [result] = await pool.query(
        `INSERT INTO books (title, author, isbn, category, published_year, status, borrowed_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          value.title,
          value.author,
          value.isbn,
          value.category,
          value.published_year,
          value.status,
          value.borrowed_by,
        ]
      );

      const [rows] = await pool.query(
        `SELECT ${BOOK_COLUMNS} FROM books WHERE id = ?`,
        [result.insertId]
      );
      return response.status(201).json({ book: rows[0] });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return response.status(409).json({
          error: "Validation failed.",
          details: { isbn: "A book with this ISBN already exists." },
        });
      }
      throw error;
    }
  })
);

app.put(
  "/api/books/:id",
  wrap(async (request, response) => {
    const id = integerId(request.params.id);
    if (!id) return response.status(400).json({ error: "Invalid book id." });

    const [existing] = await pool.query("SELECT id FROM books WHERE id = ?", [id]);
    if (existing.length === 0) return response.status(404).json({ error: "Book not found." });

    const { value, errors } = normalizeBook(request.body || {});
    if (Object.keys(errors).length > 0) {
      return response.status(400).json({ error: "Validation failed.", details: errors });
    }

    try {
      await pool.query(
        `UPDATE books
         SET title = ?, author = ?, isbn = ?, category = ?, published_year = ?,
             status = ?, borrowed_by = ?
         WHERE id = ?`,
        [
          value.title,
          value.author,
          value.isbn,
          value.category,
          value.published_year,
          value.status,
          value.borrowed_by,
          id,
        ]
      );

      const [rows] = await pool.query(
        `SELECT ${BOOK_COLUMNS} FROM books WHERE id = ?`,
        [id]
      );
      return response.json({ book: rows[0] });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return response.status(409).json({
          error: "Validation failed.",
          details: { isbn: "A book with this ISBN already exists." },
        });
      }
      throw error;
    }
  })
);

app.delete(
  "/api/books/:id",
  wrap(async (request, response) => {
    const id = integerId(request.params.id);
    if (!id) return response.status(400).json({ error: "Invalid book id." });

    const [result] = await pool.query("DELETE FROM books WHERE id = ?", [id]);
    if (result.affectedRows === 0) return response.status(404).json({ error: "Book not found." });

    return response.json({ status: "success", message: "Book deleted." });
  })
);

// JSON 404 for unknown API routes.
app.use("/api", (request, response) => {
  response.status(404).json({ error: "API endpoint not found." });
});

// Central error handler: log technical details, return a safe message.
// eslint-disable-next-line no-unused-vars
app.use((error, request, response, next) => {
  console.error(error);
  if (response.headersSent) return next(error);
  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ error: "Request body must be valid JSON." });
  }
  return response.status(500).json({ error: "Internal server error." });
});

async function start() {
  await waitForDatabase();
  await ensureSchema();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Book Management API listening on port ${PORT}`);
    console.log(`Connected to MySQL at ${DB_HOST}:${DB_PORT}/${DB_NAME}`);
  });
}

async function shutdown(signal) {
  console.log(`Received ${signal}, closing database pool...`);
  try {
    await pool.end();
  } finally {
    process.exit(0);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
