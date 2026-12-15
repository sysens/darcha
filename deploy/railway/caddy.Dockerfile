# Railway uchun: Caddyfile obrazga yoziladi (compose'da u volume orqali beriladi).
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
