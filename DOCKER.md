# Docker & E2E Testing Guide

## Overview

This guide covers running the BioChain Admin Panel with Docker and executing E2E tests in containerized environments, following CI/CD best practices.

## Docker Setup

### Multi-Stage Dockerfile Architecture

The `Dockerfile` uses a multi-stage build approach for efficiency:

1. **Builder Stage**: Compiles Angular application
2. **Tester Stage**: Runs E2E tests with Cypress
3. **Production Stage**: Serves the optimized application

#### Build Stages Explanation

```dockerfile
# Stage 1: Builder
- Installs dependencies
- Builds Angular app to /app/dist

# Stage 2: Tester  
- Installs Chromium for Cypress
- Runs E2E tests
- Useful for CI/CD pipelines

# Stage 3: Production
- Minimal runtime dependencies
- Uses 'serve' to host the app
- Optimized for deployment
```

### Building Docker Images

#### Build all stages
```bash
docker build -t biochain-admin:latest .
```

#### Build specific stage
```bash
# Build only the tester stage
docker build --target tester -t biochain-admin:test .

# Build only the production stage
docker build --target production -t biochain-admin:prod .
```

#### Build with cache optimization
```bash
docker build --build-arg BUILDKIT_INLINE_CACHE=1 \
  -t biochain-admin:latest .
```

## Running Containers

### Run Development Environment
```bash
docker-compose up dev
```
Access at: http://localhost:4200

### Run Production Server
```bash
docker-compose up prod
```
Access at: http://localhost:4200

### Run E2E Tests
```bash
# Using docker-compose (starts dev server first)
docker-compose up e2e

# Or manually with Docker
docker run --rm \
  -v $(pwd)/cypress/screenshots:/app/cypress/screenshots \
  -v $(pwd)/cypress/videos:/app/cypress/videos \
  biochain-admin:test npm run e2e
```

### Run Specific Test Suite
```bash
docker run --rm \
  -v $(pwd)/cypress:/app/cypress \
  biochain-admin:test \
  npx cypress run --spec "cypress/e2e/register.cy.ts,cypress/e2e/login.cy.ts"
```

### Run Tests in Interactive Mode
```bash
docker run -it \
  -v $(pwd)/cypress:/app/cypress \
  biochain-admin:test \
  npm run cypress:open
```

## Docker Compose Services

### Services Defined

#### `dev` Service
- **Purpose**: Development server
- **Port**: 4200
- **Features**: 
  - Live reload
  - Volume mounts for source code
  - Nodemon for auto-restart
- **Health Check**: Verifies HTTP 200 on port 4200

#### `e2e` Service
- **Purpose**: E2E testing
- **Dependencies**: Waits for `dev` service to be healthy
- **Features**:
  - Runs Cypress tests automatically
  - Volume mounts for screenshots/videos
  - Isolated network for services

#### `prod` Service
- **Purpose**: Production build server
- **Port**: 4200
- **Features**:
  - Optimized build
  - Minimal dependencies
  - Production-ready setup

### Networking

Services communicate via `biochain` Docker network:
```yaml
networks:
  biochain:
    driver: bridge
```

Use service names for internal communication:
```bash
# Inside container, access dev server at:
http://dev:4200

# Inside container, access prod server at:
http://prod:4200
```

## CI/CD Integration

### GitHub Actions Workflows

#### 1. Build and Test (`ci.yml`)

Triggers on: Push to `main`/`develop`, Pull Requests

**Jobs:**
- **build-and-test**: 
  - Tests on Node 20.x and 22.x
  - Installs dependencies
  - Lints code
  - Builds application
  - Runs unit tests with coverage
  - Runs E2E tests
  - Uploads artifacts on failure

- **docker-build**:
  - Builds Docker image
  - Caches layers for speed
  - Validates Dockerfile

- **docker-e2e**:
  - Runs E2E tests inside Docker
  - Uploads test results

#### 2. Deploy (`deploy.yml`)

Triggers on: Push to `main`, Successful CI workflow

**Jobs:**
- **deploy**:
  - Builds production image
  - Pushes to Docker Hub
  - Requires Docker Hub secrets

### GitHub Secrets Required

For deployment workflow, set these secrets in GitHub:

```bash
DOCKER_HUB_USERNAME     # Your Docker Hub username
DOCKER_HUB_ACCESS_TOKEN # Docker Hub access token
```

Create access token:
1. Go to Docker Hub → Account Settings → Security
2. Create New Access Token
3. Add to GitHub Secrets

## Best Practices for E2E Testing

### 1. Test Isolation
```yaml
# Each test should be independent
beforeEach(() => {
  cy.clearAllCookies();
  cy.clearAllLocalStorage();
  cy.visit('/login');
});
```

### 2. Explicit Waits
```bash
# Use Cypress retry mechanism instead of fixed waits
cy.get('[data-cy="submit-btn"]').should('be.visible');
```

### 3. Data Selectors
```bash
# Use data-cy attributes for reliable element selection
cy.get('[data-cy="login-username-input"]').type('admin');
```

### 4. Custom Commands
```typescript
// Reusable commands in cypress/support/commands.ts
cy.login('admin', 'password123');
cy.register('user@test.com', 'password123', 'password123');
```

### 5. Parallel Testing
```bash
# Run tests in parallel (4 workers)
cypress run --parallel --record
```

### 6. Screenshots on Failure
```yaml
# Automatically captured - check cypress/screenshots/
# Artifacts uploaded in CI on failure
```

### 7. Video Recording
```bash
# Record test execution
cypress run --record
```

## Performance Optimization

### Docker Build Optimization

1. **Use Alpine Linux** - Smaller base image
```dockerfile
FROM node:22-alpine
```

2. **Layer Caching** - Order commands by change frequency
```dockerfile
# Copy package files first (less frequent changes)
COPY package*.json ./
RUN npm ci

# Copy source code last (most frequent changes)
COPY . .
```

3. **Multi-stage Builds** - Reduce final image size
```dockerfile
FROM node:22-alpine AS builder
# Build stage
...

FROM node:22-alpine AS production
# Copy from builder
COPY --from=builder /app/dist ./dist
```

4. **GitHub Actions Caching**
```yaml
- uses: actions/setup-node@v4
  with:
    cache: 'npm'  # Caches node_modules
```

### Test Performance

1. **Run Tests in Parallel**
```bash
npm run e2e -- --parallel
```

2. **Use Headless Mode**
```bash
# Default in CI
npm run cypress:run  # Headless
npm run cypress:open # Interactive
```

3. **Optimize Wait Times**
```typescript
// Use Cypress retry instead of sleep
cy.get('[data-cy="element"]', { timeout: 8000 }).click();
```

## Troubleshooting

### Container Won't Start
```bash
# Check logs
docker-compose logs dev

# Verify port is available
lsof -i :4200
```

### Tests Timing Out
```bash
# Increase test timeout
timeout: 10000  # 10 seconds
```

### Cannot Connect Between Containers
```bash
# Check network
docker network ls
docker network inspect biochain

# Verify service names in docker-compose.yml
```

### Cypress Tests Fail in Docker
```bash
# Check Chromium installation
docker run biochain-admin:test which chromium

# Check display settings
docker run -e DISPLAY=:99 biochain-admin:test npm run cypress:run
```

## Useful Commands

```bash
# Build and run everything
docker-compose up

# Run single service
docker-compose up dev

# Run tests with compose
docker-compose up e2e

# View logs
docker-compose logs -f dev

# Stop all services
docker-compose down

# Remove volumes
docker-compose down -v

# Build without cache
docker-compose build --no-cache

# Run bash in container
docker-compose exec dev bash

# Check health
docker-compose ps

# View resource usage
docker stats
```

## Security Best Practices

1. **Don't Run as Root**
```dockerfile
USER node
```

2. **Use .dockerignore**
- Exclude node_modules, .git, etc.
- Reduces image size

3. **Scan for Vulnerabilities**
```bash
docker scan biochain-admin:latest
```

4. **Use Secrets**
- Never hardcode credentials
- Use environment variables
- Use GitHub Secrets in CI/CD

5. **Sign Images**
```bash
docker trust sign biochain-admin:latest
```

## Health Checks

The Docker setup includes health checks:

```dockerfile
HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:4200', ...)"
```

Check health status:
```bash
docker inspect --format='{{.State.Health.Status}}' biochain-admin-dev
```

## Next Steps

1. **Set up GitHub Secrets** for deployment
2. **Configure Docker Hub** repository
3. **Test CI/CD workflows** with PRs
4. **Monitor build times** and optimize
5. **Set up notifications** for failures
6. **Document environment variables** for secrets

## References

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Guide](https://docs.docker.com/compose/)
- [GitHub Actions](https://github.com/features/actions)
- [Cypress Best Practices](https://docs.cypress.io/guides/references/best-practices)
