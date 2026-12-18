FROM php:8.2-apache

LABEL maintainer="Zhang Wei" \
      description="PHP/Apache Student Management System"

# mysqli is the PHP extension used to talk to MySQL.
RUN docker-php-ext-install mysqli \
    && a2enmod rewrite \
    && printf "display_errors=Off\nlog_errors=On\n" > /usr/local/etc/php/conf.d/app.ini

COPY src/ /var/www/html/
RUN chown -R www-data:www-data /var/www/html

EXPOSE 80

# The health endpoint returns JSON only when PHP can query MySQL.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD php -r "exit(@file_get_contents('http://127.0.0.1/health.php') === false ? 1 : 0);"

CMD ["apache2-foreground"]
