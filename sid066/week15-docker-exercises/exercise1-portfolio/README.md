# Exercise 1 — Containerize a Personal Portfolio Website

Static portfolio (HTML + CSS + JavaScript) served by Nginx inside Docker.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Home, About, Projects, and Contact sections |
| `css/style.css` | Responsive styling |
| `js/main.js` | Mobile navigation, scroll effects, form validation |
| `Dockerfile` | Builds an `nginx:1.27-alpine` image containing the site |

## Prerequisites

- Docker Desktop running
- PowerShell (Windows) or any terminal

## Step-by-step

Run these commands from **this folder** (`exercise1-portfolio`).

### 1. Build the image

```powershell
docker build -t portfolio:1.0 .
```

### 2. Run the container and map the port

```powershell
docker run -d --name portfolio -p 8080:80 portfolio:1.0
```

- `-d` runs it in the background.
- `--name portfolio` gives the container a readable name.
- `-p 8080:80` maps host port **8080** to container port **80**.

### 3. Verify it is running

```powershell
docker ps
```

Open <http://localhost:8080> in a browser. You should see the Home, About,
Projects, and Contact navigation, and the portfolio should work at mobile widths too.

### 4. Inspect the container

```powershell
docker logs portfolio
docker inspect portfolio
```

### 5. Stop and remove the container

```powershell
docker stop portfolio
docker rm portfolio
docker ps -a
```

### 6. Rebuild and restart

```powershell
docker build -t portfolio:1.0 .
docker run -d --name portfolio -p 8080:80 portfolio:1.0
```

> If the name still exists because removal was skipped, clean it up with
> `docker rm -f portfolio` before running the new container.

## Deliverables checklist

- [ ] Website source: `index.html`, `css/style.css`, `js/main.js`
- [ ] `Dockerfile`
- [ ] Screenshot of `docker ps` showing the running `portfolio` container
- [ ] Screenshot of the website at `http://localhost:8080`

## Notes

- Edit the name, email, and GitHub links in `index.html` to personalize the site.
- The contact form is a front-end demo; it validates input and shows a confirmation
  message without sending data to a server.
