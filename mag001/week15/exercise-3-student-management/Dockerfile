# ---------- Exercise 3: PHP 8.2 + Apache application image ----------
FROM php:8.2-apache

LABEL org.opencontainers.image.title="Student Management System" \
      org.opencontainers.image.authors="Krishna Magar"

# PDO + MySQL driver are not compiled into the official image by default
RUN docker-php-ext-install pdo pdo_mysql \
    && a2enmod rewrite \
    && a2enmod headers

# Apache/PHP settings
RUN { \
      echo "display_errors=Off"; \
      echo "log_errors=On"; \
      echo "error_reporting=E_ALL"; \
      echo "date.timezone=Asia/Shanghai"; \
    } > /usr/local/etc/php/conf.d/app.ini

# Application code
COPY app/ /var/www/html/

# Correct ownership so PHP can write session files / uploads if needed
RUN chown -R www-data:www-data /var/www/html

EXPOSE 80
