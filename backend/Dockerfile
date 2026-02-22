FROM node:20-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install || yarn install
COPY . .
RUN npx prisma generate
EXPOSE 5000
CMD ["npm", "run", "start"]
