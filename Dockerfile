FROM node:22-alpine

WORKDIR /app

# Install production dependencies for database and backend
COPY database/package.json database/package-lock.json ./database/
RUN npm --prefix database ci --omit=dev

COPY backend/package.json backend/package-lock.json ./backend/
RUN npm --prefix backend ci --omit=dev

# Install frontend dependencies and build static bundle
COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN npm --prefix frontend ci

COPY database ./database
COPY backend ./backend
COPY frontend ./frontend

RUN npm --prefix frontend run build && rm -rf frontend/node_modules

ENV NODE_ENV=production
ENV USE_MEMORY_DB=false
ENV PORT=5000

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "backend/src/server.js"]
