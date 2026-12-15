# Kontekst — repozitoriy ildizi: docker build -f web/Dockerfile .
FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY api/package.json api/
COPY web/package.json web/
RUN npm ci -w web --no-audit --no-fund
COPY shared ./shared
COPY web ./web
# rewrites() manzili build paytida yoziladi; ishlab chiqarishda /api ni baribir Caddy yo'naltiradi
ENV NEXT_TELEMETRY_DISABLED=1 API_URL=http://api:4000
RUN npm run build -w web

FROM node:26-slim
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 API_URL=http://api:4000
WORKDIR /app
COPY --from=build --chown=node:node /app/web/.next/standalone ./
COPY --from=build --chown=node:node /app/web/.next/static ./web/.next/static
COPY --from=build --chown=node:node /app/web/public ./web/public
USER node
EXPOSE 3000
# Statik fayl emas, haqiqiy sahifa: sahifalar 500 qaytarsa, deploy muvaffaqiyatli ko'rinmasin
HEALTHCHECK --interval=15s --timeout=4s --start-period=20s CMD ["node", "-e", "fetch('http://127.0.0.1:3000/terms').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "web/server.js"]
