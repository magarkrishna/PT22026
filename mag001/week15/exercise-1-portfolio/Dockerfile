# ---------- Exercise 1: static portfolio served by Nginx ----------
# Small, official image (~20 MB compressed). Nothing to compile.
FROM nginx:1.27-alpine

# Metadata
LABEL org.opencontainers.image.title="Krishna Magar — Portfolio" \
      org.opencontainers.image.description="Static portfolio site served by Nginx" \
      org.opencontainers.image.authors="Krishna Magar"

# Replace the default Nginx site config with ours
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy only the site files into Nginx's web root
RUN rm -rf /usr/share/nginx/html/*
COPY index.html /usr/share/nginx/html/
COPY css    /usr/share/nginx/html/css
COPY js     /usr/share/nginx/html/js
COPY assets /usr/share/nginx/html/assets

EXPOSE 80

# Container is "healthy" only when Nginx answers on /
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

# nginx:alpine already ends with:
#   CMD ["nginx", "-g", "daemon off;"]
