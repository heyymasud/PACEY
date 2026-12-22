# Satu image untuk web & worker (arsitektur § 9.2).
FROM node:24-slim
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci
COPY --chown=node:node . .
# Build tidak menyentuh DB; pool hanya dibuat (belum tersambung) saat modul auth dimuat.
RUN DATABASE_OWNER_URL=postgres://build@localhost/none npm run build
ENV NODE_ENV=production
EXPOSE 3000
# web: migrasi (kunci advisory) lalu start; `exec` agar next menerima SIGTERM dan berhenti bersih. Worker menimpa CMD di compose.
CMD ["sh", "-c", "node --import tsx scripts/migrate.ts && exec node node_modules/next/dist/bin/next start -p 3000"]
