FROM node:20-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install || yarn install
COPY . .
RUN npx prisma generate
RUN chmod +x /app/start.sh
EXPOSE 5000
CMD ["/app/start.sh"]
