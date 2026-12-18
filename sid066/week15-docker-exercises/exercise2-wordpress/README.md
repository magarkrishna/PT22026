# Exercise 2 — Deploy WordPress with Docker Compose

WordPress and MySQL run as **two separate containers** on a private Docker
network. Named volumes preserve the website files and database records.

## Architecture

```text
Browser
   |
   | http://localhost:8081
   v
wordpress-app  (wordpress:6.7.2-php8.3-apache)
   |  WORDPRESS_DB_HOST=db:3306
   v
wordpress-db   (mysql:8.4)
   |
   +-- named volume wordpress_db_data     -> /var/lib/mysql
   +-- named volume wordpress_site_data   -> /var/www/html
```

## Files

| File | Purpose |
| --- | --- |
| `docker-compose.yml` | Defines the `wordpress` and `db` services, network, healthcheck, and volumes |
| `.env` | Local practice credentials and host port (auto-loaded by Compose) |
| `.env.example` | Template showing which variables to replace |

> `.env` in this folder contains **practice-only** passwords. For a real site,
> copy `.env.example` to `.env` and use strong passwords.

## Step-by-step

Run all commands from this folder (`exercise2-wordpress`).

### 1. Validate the Compose file (optional but useful)

```powershell
docker compose config
```

### 2. Start the application

```powershell
docker compose up -d
docker compose ps
```

Wait until both containers show `healthy` (the database may need 20–40 seconds
on first start). Follow the logs if needed:

```powershell
docker compose logs -f wordpress
```

### 3. Open WordPress and finish the installation

Open <http://localhost:8081>, choose your language, then fill in:

- **Site Title**: e.g. `Wei's Tech Notes`
- **Username**: e.g. `admin`
- **Password**: choose a strong password (not the container DB password)
- **Your Email**: your email
- **Search engine visibility**: unchecked is fine for a local site

Click **Install WordPress**, then log in with the admin account you just created.

### 4. Create a website with at least three pages

In the WordPress admin dashboard:

1. Go to **Pages → Add Page** and create:
   - **Home** — introduction and highlights
   - **About** — a short bio or explanation of the site
   - **Services** (or **Projects**) — what you offer / have built
   - *(Optional)* **Contact** — contact details or a contact form block
2. Click **Publish** for each page.
3. Go to **Settings → Reading**, choose **A static page**, set
   **Homepage** to "Home" and **Posts page** to a "Blog" page if you want one,
   then click **Save Changes**.
4. Some block themes, including the default **Twenty Twenty-Five** theme, do not
   have **Appearance → Menus**. A custom menu is not required for this exercise,
   so you can skip it. To open a page and check it, go to **Pages → All Pages**
   and click **View** under the page name.

The assignment only requires at least three pages. The theme's header navigation
may show different links, but each page can still be opened from the Pages list.

### 5. Verify the two containers and their connection

```powershell
docker compose ps
docker compose logs --tail=50 wordpress
docker compose logs --tail=30 db
```

The WordPress logs should show it connecting to MySQL without errors. To prove
the database contains WordPress tables, run a query inside the `db` container:

```powershell
docker compose exec db sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e "SHOW TABLES;"'
```

You should see tables such as `wp_users`, `wp_posts`, and `wp_options`.
A second check that proves the site uses the database:

```powershell
docker compose exec db sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e "SELECT ID, post_title, post_status FROM wp_posts WHERE post_type = \"page\";"'
```

Your three published pages should appear.

### 6. Stop, remove containers, and verify persistence

Stop and remove **containers only** (named volumes stay):

```powershell
docker compose down
docker volume ls | Select-String wordpress
docker compose up -d
```

Wait for the site to become available, then open <http://localhost:8081>.
Your pages and admin login should still be there.

If you use `docker compose start` / `docker compose stop` instead, containers are
kept but stopped; persistence still holds because the data lives in the volumes.

To watch the website directory persist too:

```powershell
docker compose exec wordpress ls -la /var/www/html
```

> **Warning:** `docker compose down -v` deletes both named volumes and all
> website/database data. Use it only when you intentionally want a clean reset.

### 7. Inspect running containers

```powershell
docker ps
docker compose ps
docker inspect wordpress-app
docker inspect wordpress-db
docker stats --no-stream
```

## Deliverables checklist

- [ ] `docker-compose.yml` and `.env`
- [ ] Screenshot of `docker compose ps` with both containers running/healthy
- [ ] Screenshot of the WordPress site showing the created pages
- [ ] Screenshot of the WordPress admin Pages list (three or more pages)
- [ ] Screenshot proving persistence after `docker compose down` and `up -d`
      (same pages still visible)

## Common issues

| Problem | Fix |
| --- | --- |
| Port 8081 already in use | Change `WORDPRESS_PORT` in `.env`, then run `docker compose up -d` again |
| `wordpress` container waits for `db` | Wait for the MySQL healthcheck; check `docker compose logs db` |
| "Error establishing a database connection" | Confirm all `MYSQL_*` values in `.env` match and restart with `docker compose down` then `up -d` |
| Image tag pull fails | Replace the WordPress image tag with `wordpress:latest` (or another official tag) and re-run |
| Want a completely clean install | `docker compose down -v` (destroys data) |
