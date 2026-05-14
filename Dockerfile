# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first for better cache use
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src

# Generate Prisma client and build the Nest app
RUN npm run build
RUN echo "=== DIST FILES ===" && find dist -type f
RUN npx prisma generate

# Production stage
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000
# CMD ["node", "dist/main"]
CMD ["node", "dist/src/main.js"]
