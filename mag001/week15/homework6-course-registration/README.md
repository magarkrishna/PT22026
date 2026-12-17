# Homework 6 - Student Course Registration (Multi-Container, Docker Compose)

A three-tier web application split across three containers on one Docker
Compose network:

| Service | Container | Image / build | Purpose |
|---|---|---|---|
| `frontend` | `course_frontend` | `./frontend` (`nginx:1.27-alpine`) | Static page (HTML/CSS/JS) and reverse proxy for `/api/` |
| `backend` | `course_backend` | `./backend` (`python:3.12-slim`) | Flask REST API that talks to MySQL over the Compose network |
| `db` | `course_db` | `mysql:8.0` | MySQL database with a named volume for persistence |

Only the frontend publishes a host port (`8084:80`). The backend reaches the
database using the service name `db` (`DB_HOST=db`), and Nginx reaches the
backend with `proxy_pass http://backend:5000`.

## Project structure

```
homework6-course-registration/
├── docker-compose.yml        # all three services + network + volume
├── .env.example              # optional overrides for DB credentials
├── backend/
│   ├── app.py                # Flask REST API (port 5000)
│   ├── requirements.txt      # Flask, PyMySQL, cryptography
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── index.html            # CourseHub page
│   ├── style.css
│   ├── script.js             # fetch() calls to /api/...
│   ├── nginx.conf            # static files + /api/ proxy to backend:5000
│   ├── Dockerfile
│   └── .dockerignore
├── db/
│   └── init.sql              # schema + 5 seeded courses (first start)
├── screenshots/
└── README.md
```

## How it works

- **Database** (`db/init.sql`): `courses` (code, title, credits, instructor,
  capacity, schedule) and `registrations` (student_no, full_name, email,
  course_id, registered_at). A unique key on `(student_no, course_id)` stops
  duplicate sign-ups and the API also checks course capacity.
- **Backend API** (`backend/app.py`):
  - `GET  /api/health` - API + database connection check (used by the healthcheck)
  - `GET  /api/courses` - all courses with registered count and seats left
  - `GET  /api/registrations` - all registrations joined with course details
  - `POST /api/registrations` - register a student (JSON body)
  - `DELETE /api/registrations/<id>` - remove a registration
- **Frontend**: lists courses with remaining seats, a registration form
  (picked automatically when clicking *Register* on a course), and a table of
  registered students with a *Remove* button. All data comes from the API.
- **Configuration**: database name, user and passwords come from environment
  variables in `docker-compose.yml` (overridable with a `.env` file based on
  `.env.example`).
- **Persistence**: the named volume `course_db_data` stores
  `/var/lib/mysql`, so registrations survive `docker compose down` and
  `docker compose up -d`.

## Run

```powershell
cd "D:\Semester 5\11 professional training 2\classwork\homework6-course-registration"
docker compose up -d --build
docker compose ps
```

Open <http://localhost:8084>.

### Test the API from PowerShell

```powershell
Invoke-RestMethod -Uri http://localhost:8084/api/registrations -Method Post `
  -ContentType "application/json" `
  -Body '{"student_no":"2023002","full_name":"Aayush Sharma","email":"aayush.sharma@example.com","course_id":4}' |
  ConvertTo-Json
```

### Inspect the database

```powershell
docker compose exec -T -e MYSQL_PWD=coursepass123 db mysql -ucourse_user course_db `
  -e "SELECT r.id, r.student_no, r.full_name, c.code AS course, c.title, r.registered_at FROM registrations r JOIN courses c ON c.id = r.course_id ORDER BY r.id;"
```

### Logs, stop/start and persistence check

```powershell
docker compose logs --no-color backend
docker compose down
docker compose up -d
docker compose ps
```

After `down` and `up`, the three saved registrations are still on the page
because MySQL data lives in the `course_db_data` volume.

Default credentials (development only): database `course_db`, user
`course_user` / `coursepass123`, root `rootpass123`.

## Screenshots (`screenshots/`)

| # | File | Shows |
|---|---|---|
| 1 | `01-build-and-up.png` | `docker compose up -d --build` building both images and starting all containers |
| 2 | `02-compose-ps.png` | `docker compose ps` with `course_db`, `course_backend` (healthy) and `course_frontend` |
| 3 | `03-app-home.png` | App home page with 5 courses and 0 registrations |
| 4 | `04-form-filled.png` | Registration form filled for Krishna Magar / CS205 |
| 5 | `05-after-register.png` | Flash message and first registration saved, seats updated |
| 6 | `06-registrations-list.png` | Registrations table with three students |
| 7 | `07-after-remove.png` | After removing a registration (3 rows remain, Aayush Sharma removed) |
| 8 | `08-api-test.png` | PowerShell calling `POST /api/registrations` and printing JSON |
| 9 | `09-database-records.png` | `SELECT` inside the MySQL container showing the saved rows |
| 10 | `10-container-logs.png` | `docker compose logs backend` showing startup + API requests |
| 11 | `11-down-up.png` | `docker compose down` then `up -d` and the three containers back up |
| 12 | `12-after-restart.png` | Website after restart still listing the three registrations |
