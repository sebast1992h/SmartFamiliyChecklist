FROM node:20-alpine
RUN apk add --no-cache openssl dos2unix
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install || yarn install
COPY . .
RUN npx prisma generate
RUN dos2unix /app/start.sh && chmod +x /app/start.sh
EXPOSE 5000
CMD ["/app/start.sh"]
