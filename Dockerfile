# Two stages: build with dev tools, then ship only what runs (about 60 MB smaller).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
# The monthly print service renders bundled worksheets with the system browser.
RUN apk add --no-cache chromium font-dejavu && \
    ln -s "$(command -v chromium-browser || command -v chromium)" /usr/local/bin/worksheet-chromium
ENV CHROMIUM_PATH=/usr/local/bin/worksheet-chromium
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    REQUIRE_POSTGRES=1 \
    MM_CONTENT_ROOT=/mnt/mangomeow \
    NODE_NO_WARNINGS=1
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./bundle
COPY --from=build /app/dist-server ./dist-server
RUN mkdir -p /app/dist /mnt/mangomeow && chown node:node /app/dist /mnt/mangomeow
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "dist-server/server/index.js"]
