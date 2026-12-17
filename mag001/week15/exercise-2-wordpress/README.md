# Exercise 2 — WordPress + MySQL with Docker Compose

Two separate containers on a private network, with named volumes so the site and
the database survive container removal.

## Run

```powershell
docker compose up -d
docker compose ps
```

Open <http://localhost:8081> and complete the WordPress installation
(site title, admin user, password, email).

Create at least three pages:
**Pages → Add New** → *About*, *Projects*, *Contact*.

## Verify WordPress ↔ MySQL

```powershell
docker compose exec db mysql -uwpuser -pwppass123 wordpress -e "SHOW TABLES;"
```

You should see `wp_posts`, `wp_users`, `wp_options`, …

## Verify persistence

```powershell
docker compose stop
docker compose start          # containers kept, data kept
```

Then the full cycle:

```powershell
docker compose down           # containers + network removed, volumes kept
docker compose up -d
```

Refresh the site — pages and users are still there.

> `docker compose down -v` also deletes the volumes. Use it only when you want a
> completely fresh WordPress.

## How the configuration works

| Setting | Meaning |
|---|---|
| `WORDPRESS_DB_HOST: db:3306` | `db` is the Compose service name (internal DNS) |
| `db_data:/var/lib/mysql` | MySQL data lives in the `wp_db_data` volume |
| `wp_data:/var/www/html` | WordPress files, themes and uploads live in `wp_site_data` |
| `depends_on: service_healthy` | WordPress starts only after MySQL answers pings |

## Commands

```powershell
docker compose logs -f            # follow logs (Ctrl+C to stop)
docker compose logs -f db         # only the database
docker compose restart wordpress
docker compose exec wordpress bash
docker compose down               # stop + remove containers
```

## Screenshots for submission

1. `docker compose ps`
2. WordPress installer / dashboard
3. Three pages created
4. `SHOW TABLES` output
5. Site still working after `down` + `up`
