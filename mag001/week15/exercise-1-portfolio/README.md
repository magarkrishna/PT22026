# Exercise 1 — Portfolio in Nginx

Static portfolio (Home / About / Projects / Contact) served by Nginx from a
Docker image.

## Files

| File | Purpose |
|---|---|
| `index.html` | Home / About / Projects / Contact in one page, plus the opening sequence and project modal |
| `css/style.css` | Editorial dark theme, twinkling star field, responsive layout, language modes, matrix hover translations |
| `js/script.js` | Intro sequence, EN/中 toggle, star field, click sound + ambient pad, matrix swaps + typewriter, reveal, project modal with links and focus trap, copy email, cursor |
| `assets/cv/` | CV source page and downloadable PDF |
| `assets/fonts/` | Self-hosted Instrument Serif (OFL), no external requests |
| `assets/img/` | Seven project illustrations (iris, vehicle, film, food, chat, Chinese grid, browser) plus line-only masks for the hover tint |
| `Dockerfile` | Builds the image from `nginx:1.27-alpine` |
| `nginx.conf` | Gzip, caching, security headers, SPA fallback |
| `.dockerignore` | Keeps the build context small |

## Build and run

```powershell
docker build -t krishna-portfolio:1.0 .
docker run -d --name portfolio -p 8080:80 krishna-portfolio:1.0
docker ps
```

Open <http://localhost:8080>.

## Exercise tasks

```powershell
# list running containers
docker ps

# stop and remove
docker stop portfolio
docker rm portfolio
docker ps -a

# rebuild after editing index.html, then restart
docker build -t krishna-portfolio:2.0 .
docker run -d --name portfolio -p 8080:80 krishna-portfolio:2.0
```

## Useful checks

```powershell
docker logs portfolio
docker exec -it portfolio sh            # then: nginx -t ; exit
docker inspect --format "{{.State.Health.Status}}" portfolio
```

## Personalise it

The name, email and GitHub link are in `index.html`
(search for `Krishna Magar`, `krishnamagar0216@gmail.com`, `magarkrishna`).
Project entries are inside the `#projects` section; each one uses an SVG from
`assets/img/`. Replace those SVGs with your own screenshots if you prefer
(`.jpg`/`.png` work too — just update the `src`).

Fonts are self-hosted in `assets/fonts/` (Instrument Serif, SIL Open Font
License) so the site needs no internet connection inside the container.

## Screenshots for submission

1. Successful `docker build`
2. `docker ps` with the `portfolio` container
3. Browser showing `localhost:8080`
4. `docker ps -a` after removal
5. Rebuilt container running again
