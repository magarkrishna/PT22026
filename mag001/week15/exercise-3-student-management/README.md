# Exercise 3 — Student Management System (PHP + MySQL)

A small CRUD application: add, view, update and delete students.
Two containers: `web` (PHP 8.2 + Apache) and `db` (MySQL 8.0), managed by
Docker Compose, with a persistent database volume.

## Run

```powershell
docker compose up -d --build
docker compose ps
```

Open <http://localhost:8082>.

The first build compiles `pdo_mysql` into the PHP image, so it takes a minute or
two. The `web` container waits for the `db` health check before starting.

## Application files

| File | Purpose |
|---|---|
| `app/index.php` | Student list + search |
| `app/add.php` | Create a student (validated) |
| `app/edit.php` | Update a student |
| `app/delete.php` | Delete a student (POST only) |
| `app/config.php` | Env config, PDO connection with retry, helpers |
| `app/partials/` | Shared header/footer |
| `app/assets/style.css` | UI styles |
| `db/init.sql` | Table + 4 sample students (first start only) |
| `Dockerfile` | `php:8.2-apache` + `pdo_mysql` |
| `docker-compose.yml` | `web` + `db`, network, volume, ports |

## Verify the containers talk to each other

```powershell
docker compose exec db mysql -ustudent_app -papppass123 students_db -e "SELECT * FROM students;"
docker compose logs web
```

The app uses `DB_HOST=db` — the Compose service name — not `localhost`.

## Verify persistence

```powershell
docker compose restart
```

or the full cycle:

```powershell
docker compose down
docker compose up -d
```

Records remain because the database lives in the `sms_db_data` volume.

## Reset the database (re-runs init.sql)

```powershell
docker compose down -v     # WARNING: deletes all data
docker compose up -d
```

## Useful commands

```powershell
docker compose logs -f web
docker compose exec web bash
docker compose exec db mysql -uroot -prootpass123 -e "SHOW DATABASES;"
docker compose ps
```

## Screenshots for submission

1. Build + `docker compose ps`
2. Student list
3. Add form and the new record
4. Edit form and the updated record
5. Delete confirmation / list afterwards
6. `SELECT * FROM students` from the `db` container
7. Records still present after `docker compose down` + `up -d`
