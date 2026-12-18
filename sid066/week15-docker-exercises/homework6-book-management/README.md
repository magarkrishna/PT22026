# Homework 6 — Multi-Container Online Book Management System

**Chosen application:** Online Book Management System.

Three containers are configured by one Compose file:

- **frontend** — static HTML/CSS/JavaScript served by Nginx, with `/api/` proxied to the backend
- **backend** — Node.js/Express REST API using `mysql2`
- **db** — MySQL 8.4 with a named volume for persistence

## Architecture

```text
Browser -> http://localhost:8083 -> books-frontend (Nginx)
                                         |
                                         | /api/* proxied over the library_net network
                                         v
                                   books-backend (Node.js/Express)
                                         |
                                         | DB_HOST=db:3306
                                         v
                                   books-db (MySQL 8.4)
                                         |
                                         +-- volume books_db_data -> /var/lib/mysql
                                         +-- init.sql creates and seeds the books table
```

All three services communicate through the user-defined `library_net` bridge
network. The frontend is the only service with a published port.

## Files

| Path | Purpose |
| --- | --- |
| `docker-compose.yml` | Defines frontend, backend, db, network, volumes, healthchecks |
| `.env` | Port and database credentials (practice values only) |
| `frontend/index.html` | BookHub dashboard |
| `frontend/style.css` | Styling |
| `frontend/app.js` | Fetch API client, search/filter, add/edit/delete dialog |
| `frontend/nginx.conf` | Serves the site and reverse-proxies `/api/` to `backend:3000` |
| `frontend/Dockerfile` | Nginx image |
| `backend/server.js` | Express REST API and input validation |
| `backend/package.json` | Node dependencies (`express`, `mysql2`) |
| `backend/package-lock.json` | Exact dependency versions used by the Docker build |
| `backend/Dockerfile` | Node.js image (runs `npm ci --omit=dev`) |
| `database/init.sql` | Schema and six sample books |

## REST API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check + database connectivity |
| GET | `/api/stats` | Total, available, borrowed, and category counts |
| GET | `/api/books` | List books; optional `?q=` and `?status=available\|borrowed` |
| GET | `/api/books/:id` | One book |
| POST | `/api/books` | Create a book |
| PUT | `/api/books/:id` | Update a book |
| DELETE | `/api/books/:id` | Delete a book |

The app validates required fields, ISBN format, year range, status, and
borrower rules on the server. SQL uses prepared statements.

## Step-by-step

Run all commands from this folder (`homework6-book-management`).

### 1. Build and start everything

```powershell
docker compose up -d --build
docker compose ps
```

The first build downloads the Nginx, Node.js, and MySQL base images plus npm
packages; give it a few minutes. The backend waits for MySQL to become healthy,
and the frontend waits for the backend healthcheck.

### 2. Open the application

Open <http://localhost:8083>. You should see BookHub with six sample books,
stats, search, a status filter, and Add/Edit/Delete controls.

### 3. Verify all three containers and communication

```powershell
docker compose ps
docker compose logs --tail=50 frontend
docker compose logs --tail=50 backend
docker compose logs --tail=50 db
```

Backend logs should include:

```text
Book Management API listening on port 3000
Connected to MySQL at db:3306/library_db
```

Health checks:

```powershell
Invoke-RestMethod http://localhost:8083/api/health | ConvertTo-Json
Invoke-RestMethod http://localhost:8083/api/stats | ConvertTo-Json
Invoke-RestMethod http://localhost:8083/api/books | ConvertTo-Json -Depth 5
```

The health response should contain `"database": "connected"`. This proves the
request path frontend (Nginx) -> backend (Node.js) -> database (MySQL).

You can also check the Docker network and volumes:

```powershell
docker network inspect library_net
docker volume inspect books_db_data
```

### 4. Add, edit, and delete books

- Click **Add Book**, fill in title, author, ISBN, category, year, and status.
  If the status is **Borrowed**, enter a borrower name.
- Use **Edit** to update a record (for example, mark a book as borrowed or
  available).
- Use **Delete** and confirm.
- Use the search box and status dropdown to filter. The stats cards update after
  each change.

Suggested test record:

| Field | Value |
| --- | --- |
| Title | Docker Deep Dive |
| Author | Nigel Poulton |
| ISBN | 9781910080082 |
| Category | Containers |
| Published year | 2023 |
| Status | Available |

### 5. Stop/restart and verify database persistence

```powershell
docker compose stop
docker compose ps
docker compose start
docker compose ps
```

Wait for the containers to be healthy, reload <http://localhost:8083>, and check
that the book you added is still there.

Then test full container replacement (volumes are kept):

```powershell
docker compose down
docker compose up -d
```

Confirm the records remain. This works because MySQL stores its data in the
named volume `books_db_data`.

> **Warning:** `docker compose down -v` deletes the database volume and all
> records. The six sample rows are reseeded only when the volume is empty.

### 6. Inspect containers and logs

```powershell
docker ps
docker compose ps
docker compose logs --tail=50 backend
docker logs books-backend
docker inspect books-frontend
docker inspect books-backend
docker inspect books-db
docker stats --no-stream
```

### 7. Verify environment-variable configuration

```powershell
docker compose config
```

This prints the resolved Compose file, showing the database credentials coming
from `.env`. The backend connects using `DB_HOST=db`, the service name on the
Docker network.

## Deliverables checklist

- [ ] Complete source code (`frontend/`, `backend/`, `database/`)
- [ ] `frontend/Dockerfile` and `backend/Dockerfile`
- [ ] `docker-compose.yml` and `.env`
- [ ] Screenshot of `docker compose ps` showing all three containers
- [ ] Screenshot of BookHub with the seeded books and stats
- [ ] Screenshot of the Add Book dialog or a newly added book
- [ ] Screenshot of `/api/health` or logs proving backend-to-database connectivity
- [ ] Screenshot after restart with added records still present
- [ ] Screenshot of container logs or `docker inspect`

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Port 8083 already in use | Change `APP_PORT` in `.env`, then `docker compose up -d` |
| Backend keeps restarting | Check `docker compose logs backend`; verify `.env` credentials match the database values |
| Nginx returns 502 | Backend may still be starting or unhealthy; wait and reload, then inspect logs |
| npm install fails during build | Check internet access to the npm registry and rebuild |
| `mysql` authentication errors | If credentials changed after the volume was created, run `docker compose down -v` to reinitialize |
| No sample books | `init.sql` runs only on an empty database volume; reset with `docker compose down -v` |
| Frontend loads but table empty | Open `/api/books` directly and check the browser Network tab for errors |
