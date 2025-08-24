FROM node:alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY ./{public,src,configs} .
CMD ["node", "src/index.js"]