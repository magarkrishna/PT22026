"""Homework 6 - Course Registration REST API (Flask + MySQL)."""

import os
import re
import time

import pymysql
from flask import Flask, jsonify, request

app = Flask(__name__)

DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "db"),
    "port": int(os.environ.get("DB_PORT", "3306")),
    "user": os.environ.get("DB_USER", "course_user"),
    "password": os.environ.get("DB_PASSWORD", "coursepass123"),
    "database": os.environ.get("DB_NAME", "course_db"),
    "charset": "utf8mb4",
    "cursorclass": pymysql.cursors.DictCursor,
    "autocommit": True,
}

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def connect():
    return pymysql.connect(**DB_CONFIG)


def wait_for_db(attempts=30, delay=2):
    for attempt in range(1, attempts + 1):
        try:
            conn = connect()
            conn.close()
            print(f"Connected to MySQL at {DB_CONFIG['host']}:{DB_CONFIG['port']} "
                  f"(database {DB_CONFIG['database']})", flush=True)
            return
        except pymysql.MySQLError as exc:
            print(f"Waiting for MySQL ({attempt}/{attempts}): {exc}", flush=True)
            time.sleep(delay)
    raise RuntimeError("MySQL is not reachable")


def fetch_all(sql, params=None):
    conn = connect()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params or ())
            return cur.fetchall()
    finally:
        conn.close()


def fetch_one(sql, params=None):
    conn = connect()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params or ())
            return cur.fetchone()
    finally:
        conn.close()


def execute(sql, params=None):
    conn = connect()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params or ())
            return cur.lastrowid
    finally:
        conn.close()


def course_rows():
    return fetch_all(
        """
        SELECT c.id, c.code, c.title, c.credits, c.instructor, c.capacity, c.schedule,
               COUNT(r.id) AS registered,
               (c.capacity - COUNT(r.id)) AS seats_left
        FROM courses c
        LEFT JOIN registrations r ON r.course_id = c.id
        GROUP BY c.id
        ORDER BY c.code
        """
    )


@app.get("/api/health")
def health():
    try:
        fetch_one("SELECT 1 AS ok")
        return jsonify({"status": "ok", "database": "connected"})
    except pymysql.MySQLError as exc:
        return jsonify({"status": "error", "database": str(exc)}), 503


@app.get("/api/courses")
def list_courses():
    return jsonify(course_rows())


@app.get("/api/registrations")
def list_registrations():
    rows = fetch_all(
        """
        SELECT r.id, r.student_no, r.full_name, r.email, r.course_id,
               r.registered_at, c.code AS course_code, c.title AS course_title
        FROM registrations r
        JOIN courses c ON c.id = r.course_id
        ORDER BY r.registered_at DESC, r.id DESC
        """
    )
    return jsonify(rows)


@app.post("/api/registrations")
def add_registration():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Send a JSON object with the registration details."}), 400

    student_no = str(data.get("student_no", "")).strip().upper()
    full_name = str(data.get("full_name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    course_id = data.get("course_id")

    errors = []
    if not re.fullmatch(r"[A-Z0-9]{4,20}", student_no):
        errors.append("Student number must be 4-20 letters or digits.")
    if len(full_name) < 2 or len(full_name) > 100:
        errors.append("Please enter the student's full name.")
    if not EMAIL_RE.match(email) or len(email) > 120:
        errors.append("Please enter a valid email address.")
    try:
        course_id = int(course_id)
    except (TypeError, ValueError):
        errors.append("Please choose a course.")
        course_id = 0
    if errors:
        return jsonify({"error": " ".join(errors)}), 400

    course = fetch_one("SELECT * FROM courses WHERE id = %s", (course_id,))
    if not course:
        return jsonify({"error": "That course does not exist."}), 404

    taken = fetch_one(
        "SELECT COUNT(*) AS total FROM registrations WHERE course_id = %s",
        (course_id,),
    )["total"]
    if taken >= course["capacity"]:
        return jsonify({"error": f"{course['code']} is already full."}), 409

    try:
        reg_id = execute(
            """
            INSERT INTO registrations (student_no, full_name, email, course_id)
            VALUES (%s, %s, %s, %s)
            """,
            (student_no, full_name, email, course_id),
        )
    except pymysql.err.IntegrityError as exc:
        if exc.args and exc.args[0] == 1062:
            return jsonify({
                "error": f"{full_name} ({student_no}) is already registered for {course['code']}."
            }), 409
        raise

    row = fetch_one(
        """
        SELECT r.id, r.student_no, r.full_name, r.email, r.course_id,
               r.registered_at, c.code AS course_code, c.title AS course_title
        FROM registrations r
        JOIN courses c ON c.id = r.course_id
        WHERE r.id = %s
        """,
        (reg_id,),
    )
    return jsonify(row), 201


@app.delete("/api/registrations/<int:reg_id>")
def delete_registration(reg_id):
    existing = fetch_one("SELECT id FROM registrations WHERE id = %s", (reg_id,))
    if not existing:
        return jsonify({"error": "Registration not found."}), 404
    execute("DELETE FROM registrations WHERE id = %s", (reg_id,))
    return jsonify({"message": "Registration removed.", "id": reg_id})


@app.errorhandler(404)
def not_found(_error):
    return jsonify({"error": "Not found."}), 404


@app.errorhandler(405)
def method_not_allowed(_error):
    return jsonify({"error": "Method not allowed."}), 405


if __name__ == "__main__":
    wait_for_db()
    app.run(host="0.0.0.0", port=5000)
