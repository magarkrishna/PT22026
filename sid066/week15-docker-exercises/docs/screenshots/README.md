# Screenshot Checklist

The assignment requires screenshots of running containers and the deployed
applications. Capture these after running each project. Save the images in this
folder with clear names. On Windows, `Win + Shift + S` opens the snipping tool;
paste into Paint or another image editor and save as PNG.

Suggested naming convention: `NN-exercise-description.png`.

## Exercise 1 — Portfolio

- [ ] `01-ex1-docker-ps.png` — output of `docker ps` showing the `portfolio` container and `0.0.0.0:8080->80/tcp`
- [ ] `02-ex1-homepage.png` — browser at <http://localhost:8080> showing the Home section
- [ ] `03-ex1-projects-contact.png` — browser scrolled to Projects/Contact sections (optional extra proof)
- [ ] `04-ex1-rebuilt.png` — terminal after rebuilding and restarting, with `docker ps` output (optional)

Commands:

```powershell
cd exercise1-portfolio
docker build -t portfolio:1.0 .
docker run -d --name portfolio -p 8080:80 portfolio:1.0
docker ps
```

## Exercise 2 — WordPress

- [ ] `05-ex2-compose-ps.png` — `docker compose ps` showing `wordpress-app` and `wordpress-db`
- [ ] `06-ex2-site-pages.png` — front end at <http://localhost:8081> showing your site after Home, About, and Services have been created
- [ ] `07-ex2-wp-admin-pages.png` — WordPress admin **Pages** list showing three or more published pages
- [ ] `08-ex2-db-tables.png` — output of the MySQL table query
- [ ] `09-ex2-persistence.png` — the site still showing pages after `docker compose down` and `docker compose up -d`

Commands and verification queries are in
[`../../exercise2-wordpress/README.md`](../../exercise2-wordpress/README.md).

## Exercise 3 — Student Management System

- [ ] `10-ex3-compose-ps.png` — `docker compose ps` showing `student-app` and `student-db`
- [ ] `11-ex3-directory.png` — Student Directory with records
- [ ] `12-ex3-add-form.png` — Add Student form (or success message after adding)
- [ ] `13-ex3-edit.png` — Edit Student form or updated record (optional)
- [ ] `14-ex3-health.png` — <http://localhost:8082/health.php> showing `"database": "connected"`
- [ ] `15-ex3-persistence.png` — records still present after `docker compose restart`

## Homework 5 — House Price Prediction

- [ ] `16-hw5-docker-ps.png` — `docker ps` showing the running `house-price-app` with port `5001->5000`
- [ ] `17-hw5-web-prediction.png` — web UI after a successful prediction
- [ ] `18-hw5-api.png` — API response in a browser/API client/terminal
- [ ] `19-hw5-logs.png` — output of `docker logs house-price-app` showing requests
- [ ] `20-hw5-restart.png` — app still working after stop/start (optional extra proof)

## Homework 6 — Online Book Management

- [ ] `21-hw6-compose-ps.png` — `docker compose ps` showing `books-frontend`, `books-backend`, and `books-db`
- [ ] `22-hw6-dashboard.png` — BookHub page with sample books and stats
- [ ] `23-hw6-add-or-edit.png` — Add/Edit Book dialog or newly added book
- [ ] `24-hw6-health.png` — <http://localhost:8083/api/health> showing database connected
- [ ] `25-hw6-logs.png` — backend logs showing `Connected to MySQL at db:3306/library_db` and API requests
- [ ] `26-hw6-persistence.png` — added book still present after `docker compose down` and `docker compose up -d`

## Tips

- Show the browser address bar or terminal prompt in screenshots so the URL or
  command is visible.
- For container screenshots, make sure container names, status, and port
  mappings are readable.
- If you use `docker compose ps -a`, include stopped containers only when
  demonstrating the stop step.
- Do not include real passwords in screenshots. The practice passwords in
  `.env` are non-sensitive, but avoid showing them in editor screenshots.
