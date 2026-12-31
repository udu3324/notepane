FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG PASSWORD
ENV PASSWORD=${PASSWORD}
ARG WEB_PORT
ENV WEB_PORT=${WEB_PORT}
ARG TRUSTED_IP_HEADER
ENV TRUSTED_IP_HEADER=${TRUSTED_IP_HEADER}
ARG WEBHOOK
ENV WEBHOOK=${WEBHOOK}
ARG POSTGRES_USER
ENV POSTGRES_USER=${POSTGRES_USER}
ARG POSTGRES_PASSWORD
ENV POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
ARG POSTGRES_DB
ENV POSTGRES_DB=${POSTGRES_DB}
ARG ORIGIN
ENV ORIGIN=${ORIGIN}
RUN npm run build
RUN npm prune --production

FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/build build/
COPY --from=builder /app/node_modules node_modules/
COPY --from=builder /app/static static/
COPY --from=builder /app/src/service-worker src/service-worker/
COPY package.json .
EXPOSE 3000
ENV NODE_ENV=production
CMD [ "node", "build" ]