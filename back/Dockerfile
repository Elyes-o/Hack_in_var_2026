# À construire depuis la racine du dépôt : le back lit data/base-connaissances/fiches.json.
FROM node:24.23-alpine
WORKDIR /app/back
COPY back/package.json back/package-lock.json ./
RUN npm ci --omit=dev
COPY data/base-connaissances/fiches.json /app/data/base-connaissances/fiches.json
COPY back/src ./src
ENV NODE_ENV=production PORT=8080
USER node
EXPOSE 8080
HEALTHCHECK CMD wget -qO- http://127.0.0.1:8080/sante || exit 1
CMD ["node", "src/main.ts"]
