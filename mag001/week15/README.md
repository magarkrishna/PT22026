# Week 15 - Docker and Containerization

Krishna Magar (mag001) - Software Engineering, Yunnan University

## Contents

| Folder | Task | Summary |
|---|---|---|
| `exercise-1-portfolio/` | Exercise 1 | Personal portfolio website served by Nginx in a Docker container |
| `exercise-2-wordpress/` | Exercise 2 | WordPress and MySQL in two containers using Docker Compose |
| `exercise-3-student-management/` | Exercise 3 | PHP + MySQL Student Management System (add, view, edit, delete) |
| `exercise-4-github-homepage/` | Exercise 4 (optional) | GitHub profile README as homepage and live portfolio link |
| `homework5-ml-app/` | Homework 5 | Student Performance Prediction - Flask + scikit-learn model in a Docker container |
| `homework6-course-registration/` | Homework 6 | Student Course Registration - Nginx frontend, Flask REST API and MySQL with Docker Compose |

Each folder has its own `README.md` and a `screenshots/` folder with the
captured results.

## Ports

| Task | URL |
|---|---|
| Exercise 1 - Portfolio | http://localhost:8080 |
| Exercise 2 - WordPress | http://localhost:8081 |
| Exercise 3 - Student Management | http://localhost:8082 |
| Homework 5 - Student Performance Prediction | http://localhost:8083 |
| Homework 6 - Student Course Registration | http://localhost:8084 |

## Run

```powershell
# Exercise 1 - single container
cd exercise-1-portfolio
docker build -t krishna-portfolio:2.0 .
docker run -d --name portfolio -p 8080:80 krishna-portfolio:2.0

# Exercise 2 - WordPress + MySQL
cd ..\exercise-2-wordpress
docker compose up -d

# Exercise 3 - Student Management System
cd ..\exercise-3-student-management
docker compose up -d --build

# Homework 5 - Machine Learning app
cd ..\homework5-ml-app
docker build -t krishna/ml-app:1.0 .
docker run -d --name ml_app -p 8083:5000 krishna/ml-app:1.0

# Homework 6 - Student Course Registration
cd ..\homework6-course-registration
docker compose up -d --build
```

Exercise 2, 3 and Homework 6 use MySQL with named volumes, and Homework 5 keeps
the trained `model.joblib` inside the image. Data and predictions still work
after the containers are stopped, removed and started again.

## Screenshots

### Exercise 1 (Portfolio website)
- Build of `krishna-portfolio:1.0`, running container and website
- Logs, exec and inspect output
- Stop and remove, then rebuild as `krishna-portfolio:2.0` with the updated footer

### Exercise 2 (WordPress + MySQL)
- WordPress installation and dashboard
- Home, About, Projects and Contact pages
- `SHOW TABLES;` from the MySQL container
- Site still working after `docker compose stop/start` and `down` + `up -d`

### Exercise 3 (Student Management System)
- Student list, add form, edit form and delete
- `SELECT * FROM students;` from the MySQL container
- Records still present after `docker compose restart` and `down` + `up -d`

### Exercise 4 (GitHub homepage)
- GitHub profile page showing the profile README at `github.com/magarkrishna`
- Portfolio repository with its website link to the live site

### Homework 5 (Student Performance Prediction)
- App home page, filled form and two predictions (79.7 pass, 50.1 below pass mark)
- Model training output (`R2 0.816`, `MAE 3.37`), `docker build` and `docker run`
- Container logs, JSON API test and prediction after `docker stop/start`

### Homework 6 (Student Course Registration)
- `docker compose up -d --build` and `docker compose ps` with 3 containers
- Home page, registration form, saved registrations and removal
- PowerShell API test, `SELECT` inside MySQL, backend logs
- `docker compose down` then `up -d`, registrations still kept in the volume
