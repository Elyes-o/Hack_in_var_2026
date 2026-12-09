# Le site, construit deux fois et servi par nginx :
# /          version branchée sur le back (même adresse : nginx relaie /api/ vers le back) ;
# /secours/  version en réponses simulées, qui marche même si le back ou le modèle est en panne.
FROM node:24.23-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG CHAT_API_URL=/api/chat
RUN VITE_CHAT_API_URL="$CHAT_API_URL" npm run build -- --outDir dist/site \
 && VITE_CHAT_API_URL= npm run build -- --outDir dist/secours

FROM nginx:1.31-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/site /srv/site
COPY --from=build /app/dist/secours /srv/site/secours
