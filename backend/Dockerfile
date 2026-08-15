FROM mcr.microsoft.com/playwright:v1.46.0-jammy AS base
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 4000
CMD ["node", "dist/server.js"]
