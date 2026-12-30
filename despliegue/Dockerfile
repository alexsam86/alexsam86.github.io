# Compila el sitio y lo sirve con Caddy. Se construye desde la raíz del proyecto:
#   docker build -f despliegue/Dockerfile --build-arg SITIO_URL=https://midominio.cl -t portafolio .
FROM node:24-slim AS compilacion
ARG SITIO_URL
WORKDIR /sitio
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN SITIO_URL="$SITIO_URL" npm run build

FROM caddy:2-alpine
COPY despliegue/Caddyfile /etc/caddy/Caddyfile
COPY --from=compilacion /sitio/dist /srv
