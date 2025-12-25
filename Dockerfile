# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm ci --only=development

# Copy source code
COPY . .

# Build Angular application
RUN npm run build

# Test stage - Run Cypress E2E tests
FROM node:22-alpine AS tester

WORKDIR /app

# Install dependencies needed for Cypress
RUN apk add --no-cache \
    chromium \
    ca-certificates \
    tzdata

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy built app from builder stage
COPY --from=builder /app/dist ./dist

# Copy Cypress files
COPY cypress ./cypress
COPY cypress.config.ts ./

# Expose port for dev server
EXPOSE 4200

# Health check
HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:4200', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Default command - run tests
CMD ["npm", "run", "e2e"]

# Production stage - Serve the app
FROM node:22-alpine AS production

WORKDIR /app

# Install serve to run the built app
RUN npm install -g serve

# Copy package files for dependency info
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy built app from builder stage
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 4200

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:4200', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Serve the application
CMD ["serve", "-s", "dist", "-l", "4200"]
