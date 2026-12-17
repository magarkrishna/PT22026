# Exercise 3 — Student Management System (PHP + MySQL)

A small CRUD application built with PHP 8.2/Apache and MySQL 8.4, deployed as
two containers managed by Docker Compose.

## Architecture

```text
Browser
   |
   | http://localhost:8082
   v
student-app  (PHP 8.2 + Apache, custom image built from ./Dockerfile)
   |  DB_HOST=db  (the Compose service name)
   v
student-db   (mysql:8.4)
   |
   +-- named volume student_db_data -> /var/lib/mysql
   +-- ./database/init.sql -> creates and seeds the students table on first start
```

## Features

- **Create** a student on `add.php`
- **Read** all students on `index.php`
- **Update** a student on `edit.php`
- **Delete** a student from the list (POST + confirmation)
- Server-side validation, prepared statements, and CSRF protection
- JSON health endpoint at `health.php` that proves PHP can query MySQL

## Files

| Path | Purpose |
| --- | --- |
| `Dockerfile` | Builds the PHP/Apache image and installs the `mysqli` extension |
| `docker-compose.yml` | Defines the `app` and `db` services, network, healthcheck, and volume |
| `.env` | Local practice port and database credentials |
| `database/init.sql` | Schema and sample rows, mounted into MySQL's init directory |
| `src/index.php` | Student list and dashboard |
| `src/add.php` | Create form |
| `src/edit.php` | Update form |
| `src/delete.php` | Delete handler (POST only) |
| `src/health.php` | Database connectivity check |
| `src/includes/` | Shared functions, header, footer, form partial |
| `src/config/database.php` | Reads `DB_*` environment variables and connects with mysqli |

## Step-by-step

Run all commands from this folder (`exercise3-student-management`).

### 1. Build and start the containers

```powershell
docker compose up -d --build
docker compose ps
```

The `app` container waits for the `db` healthcheck. First build may take a
minute while PHP installs `mysqli`.

### 2. Open the application

Open <http://localhost:8082>. You should see the Student Directory with the four
sample rows from `init.sql`.

### 3. Verify PHP ↔ MySQL communication

Open <http://localhost:8082/health.php> in a browser or run:

```powershell
Invoke-RestMethod http://localhost:8082/health.php | ConvertTo-Json
```

Expected output includes:

```json
{
  "status": "ok",
  "database": "connected",
  "database_host": "db",
  "database_name": "student_db",
  "student_count": 4
}
```

You can also inspect the tables directly inside the database container:

```powershell
docker compose exec db sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e "SHOW TABLES; SELECT * FROM students;"'
```

### 4. Add, update, and delete records

- Click **+ Add Student**, fill in the form, and submit. Use a new, unique
  student number such as `2024010`.
- Click **Edit** on a row, change a field, and save.
- Click **Delete** and confirm the browser dialog.
- Add at least three more records so there is enough data for screenshots.

If you submit duplicate student numbers or an invalid email, the form shows
field-level errors instead of saving.

### 5. Restart the containers and verify persistence

```powershell
docker compose restart
docker compose ps
```

Wait for both services to be healthy again, reload <http://localhost:8082>, and
confirm your added records are still listed.

To test full container replacement without losing data:

```powershell
docker compose down
docker compose up -d
```

Because `student_db_data` is a named volume, the records remain.

> **Warning:** `docker compose down -v` deletes the database volume and all
> student records. The original four sample rows are only reseeded if the volume
> is empty and `init.sql` runs again.

### 6. Inspect containers and logs

```powershell
docker ps
docker compose ps
docker compose logs --tail=50 app
docker compose logs --tail=50 db
docker inspect student-app
```

## Deliverables checklist

- [ ] Application source code (`src/`)
- [ ] `Dockerfile`
- [ ] `docker-compose.yml` and `.env`
- [ ] Screenshot of `docker compose ps` showing both containers
- [ ] Screenshot of the Student Directory listing records
- [ ] Screenshot of the Add Student form (and/or its success message)
- [ ] Screenshot of the health endpoint showing `"database": "connected"`
- [ ] Screenshot after restart proving the added records remain

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `app` stays "unhealthy" | Check `docker compose logs app`; make sure DB credentials match `.env` |
| Port 8082 already in use | Change `APP_PORT` in `.env` and run `docker compose up -d` |
| "Could not connect to the student database" | Wait for `student-db` to become healthy, then reload |
| Database credentials changed after first start | `docker compose down -v` then `docker compose up -d` to reinitialize MySQL |
| Table is empty | The app creates the table automatically, but sample rows only come from `init.sql` on an empty volume |
