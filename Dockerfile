# Stage 1: build the Angular application
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

# Stage 2: install only production dependencies
FROM node:20-alpine AS prod-deps

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

# Stage 3: runtime image with SSR server
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production \
    PORT=4000

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package*.json ./

EXPOSE 4000

CMD ["node", "dist/toolsphere/server/server.mjs"]

