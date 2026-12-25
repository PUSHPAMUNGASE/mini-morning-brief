
FROM node:24-alpine

WORKDIR /app

COPY backend/package*.json ./

RUN npm install

COPY backend/ ./backend/

COPY database/ ./database/

WORKDIR /app/backend

RUN npx tsc

EXPOSE 5000

CMD ["node", "dist/server.js"]
