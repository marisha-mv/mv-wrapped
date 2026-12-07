FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY src ./src
COPY public ./public
COPY covers.json ./covers.json
COPY areas.json ./areas.json
COPY outcomes.json ./outcomes.json
ENV PORT=8080 NODE_ENV=production
USER node
EXPOSE 8080
CMD ["node", "src/server.mjs"]
