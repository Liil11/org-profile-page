# --- Stage 1: Build the React App ---
FROM node:20-alpine AS builder
WORKDIR /app

# Install ALL dependencies (including Vite)
COPY package*.json ./
RUN npm ci

# Copy source code and build
COPY . .
RUN npm run build

# --- Stage 2: Production Server ---
FROM node:20-alpine
WORKDIR /app

# Install only production dependencies (Express, etc.)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the built frontend from Stage 1
COPY --from=builder /app/dist ./dist

# Copy the backend code
COPY --from=builder /app/server.ts ./
COPY --from=builder /app/api ./api
COPY --from=builder /app/tsconfig.json ./

# Install tsx globally so we can run server.ts
RUN npm install -g tsx

EXPOSE 3000
CMD ["tsx", "server.ts"]