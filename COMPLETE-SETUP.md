# BioChain Admin Panel - Complete Setup & Deployment Guide

## Overview
This guide covers the complete setup of the BioChain Admin Panel with Cypress E2E testing, Docker containerization, and Jenkins CI/CD pipeline.

## Table of Contents
1. [Quick Start](#quick-start)
2. [Local Development](#local-development)
3. [Testing](#testing)
4. [Docker Setup](#docker-setup)
5. [Jenkins CI/CD Pipeline](#jenkins-cicd-pipeline)
6. [Production Deployment](#production-deployment)
7. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Prerequisites
- Node.js 20.x or 22.x
- npm 10+
- Docker & Docker Compose (for containerized testing/deployment)
- Jenkins (for CI/CD pipeline)

### Installation
```bash
# Clone repository
git clone <repository-url>
cd admin-panel

# Install dependencies
npm install

# Install Cypress (if not already installed)
npm install --save-dev cypress

# Verify installation
npm run cypress:run -- --version
```

---

## Local Development

### Development Server
```bash
npm start
```
- Server runs on `http://localhost:4200`
- Hot reload enabled
- Open browser to see the application

### Development with Docker
```bash
docker-compose up dev
```
- Runs development server in container
- Accessible at `http://localhost:4200`
- Volume mounted for live code reloading

---

## Testing

### Cypress Testing Documentation
See [cypress/README.md](./cypress/README.md) for detailed Cypress documentation.

### Running Tests Locally

#### Open Cypress Test Runner (Interactive)
```bash
npm run cypress:open
```
- Opens Cypress Test Runner in browser
- Choose "E2E Testing"
- Select test file to run
- Watch real-time test execution

#### Run All Tests (Headless)
```bash
npm run cypress:run
```
- Runs all tests in headless mode
- Outputs test results to console
- Screenshots captured on failure

#### Run Specific Test Suite
```bash
npx cypress run --spec "cypress/e2e/login.cy.ts"
```

#### Run Tests with Dev Server
```bash
npm run e2e
```
- Starts dev server automatically
- Runs tests in headless mode
- Closes server after tests complete

### Test Suites Overview

| Suite | Tests | Status | Coverage |
|-------|-------|--------|----------|
| Auth Flow | 7 | ✅ Passing | Custom commands, public pages |
| Login | 6 | ✅ Passing | Form validation, error handling |
| Register | 12 | ✅ Passing | Form validation, optional fields |
| Dashboard | 3 | ⚠️ Partial | Requires complete component setup |
| Users | 2 | ⚠️ Partial | Requires component implementation |
| Blockchain | 2 | ⚠️ Partial | Requires component implementation |
| Staking | 2 | ⚠️ Partial | Requires component implementation |
| Navigation | 2 | ⚠️ Partial | Requires navigation setup |

**Total: 56 tests | 25 Passing (100% core auth tests)**

### Test Data
Located in `cypress/fixtures/testData.json`:
- Admin user credentials
- Test users
- Sample blockchain data
- Staking pools

### Custom Commands
See [cypress/README.md](./cypress/README.md) for details on custom commands:
- `cy.login(username, password)` - Login user
- `cy.logout()` - Logout user
- `cy.register(user, email, password, confirmPassword)` - Register user
- `cy.registerFull(user, email, fullName, phone, password, confirmPassword)` - Register with all fields

### Data-cy Attributes Added

**Login Form** (`src/app/pages/login/login.html`):
- `data-cy="login-username-input"`
- `data-cy="login-password-input"`
- `data-cy="login-submit-btn"`

**Register Form** (`src/app/pages/register/register.html`):
- `data-cy="register-username-input"`
- `data-cy="register-email-input"`
- `data-cy="register-fullName-input"`
- `data-cy="register-phoneNumber-input"`
- `data-cy="register-password-input"`
- `data-cy="register-confirmPassword-input"`
- `data-cy="register-submit-btn"`

---

## Docker Setup

### Docker Architecture

#### Multi-Stage Dockerfile
1. **Builder Stage** - Compiles Angular application
2. **Tester Stage** - Installs Chromium and runs Cypress tests
3. **Production Stage** - Serves optimized application

### Docker Compose Services

#### Development Service
```bash
docker-compose up dev
```
- Runs `npm start`
- Port: 4200
- Volume: Live code reloading
- Network: biochain-network

#### Testing Service
```bash
docker-compose up e2e
```
- Runs Cypress tests in container
- Includes headless Chromium
- Generates test reports
- Network: biochain-network

#### Production Service
```bash
docker-compose up prod
```
- Serves pre-built Angular app
- Port: 3000
- Optimized for production
- Network: biochain-network

### Docker Compose Up (All Services)
```bash
docker-compose up
```
- Starts all services simultaneously
- Creates isolated biochain-network
- Services communicate via container names
- Health checks enabled

### Docker Build Optimization
- **Alpine Linux** - Minimal base image size
- **Multi-stage build** - Only production files in final image
- **npm ci** - Faster, more reliable than npm install
- **Layer caching** - Dependencies cached separately from code

### Docker Ignore
`.dockerignore` excludes:
- node_modules
- dist/
- coverage/
- cypress/screenshots/
- cypress/videos/
- .git/
- .env files

### Example: Build and Run Production
```bash
# Build Docker image
docker build -t biochain-admin:latest .

# Run production container
docker run -p 3000:3000 biochain-admin:latest

# Access application
# Open browser to http://localhost:3000
```

---

## Jenkins CI/CD Pipeline

### Jenkins Pipeline Overview
See [JENKINS.md](./JENKINS.md) for complete Jenkins documentation.

### Pipeline Stages

1. **Checkout** - Clone repository from Git
2. **Setup** - Configure Node.js environment
3. **Install** - Install npm dependencies
4. **Lint** - Run ESLint code quality checks
5. **Build** - Compile Angular application
6. **Unit Tests** - Run unit tests with Jest/Karma
7. **Build Docker** - Create Docker image with build cache
8. **E2E Tests** - Run Cypress tests in container
9. **Security Scan** - Scan Docker image for vulnerabilities
10. **Build Production** - Create production-optimized build
11. **Push to Registry** - Push Docker image to Docker Hub
12. **Deploy** - Deploy to staging/production (main branch only)

### Jenkins Declarative Pipeline
File: `Jenkinsfile`

#### Features
- Parallel execution (Unit Tests + Docker Build)
- Conditional deployment (main branch only)
- Docker registry management
- Security scanning with docker scan
- Manual approval for production
- Post-build cleanup
- Email notifications

#### Environment Variables
```groovy
environment {
    NODE_ENV = 'production'
    CI = 'true'
    DOCKER_REGISTRY = 'docker.io'
    DOCKER_IMAGE = "${env.DOCKER_REGISTRY}/<your-username>/biochain-admin"
    DOCKER_CREDENTIALS = 'docker-hub-credentials'
}
```

### Jenkins Scripted Pipeline (Alternative)
File: `Jenkinsfile.scripted`

#### Features
- Groovy-based dynamic pipeline
- Parallel node execution
- Custom error handling
- Dynamic stage generation
- Advanced logging

### Setting Up Jenkins

#### Prerequisites
- Jenkins 2.400+ with Pipeline plugin
- Docker installed on Jenkins agent
- Git plugin for SCM
- Email Extension plugin (for notifications)

#### Required Plugins
See JENKINS.md section "Install Required Plugins" for complete list.

#### Create Jenkins Credentials
```groovy
// Docker Hub Credentials
Scope: Global
Username: <your-docker-username>
Password/Token: <your-docker-token>
ID: docker-hub-credentials
Description: Docker Hub Registry Credentials
```

#### Create Jenkins Job
1. New Item → Pipeline
2. Name: `biochain-admin-pipeline`
3. Configure → Pipeline → Definition: Pipeline script from SCM
4. SCM: Git
5. Repository URL: `<your-git-repo>`
6. Credentials: Git credentials
7. Branch: `*/main`, `*/develop`
8. Script Path: `Jenkinsfile`

#### Configure Build Triggers
- **Poll SCM** (Recommended for on-prem)
  ```
  Schedule: H/15 * * * *  # Every 15 minutes
  ```
- **GitHub Webhook** (Recommended for GitHub)
  ```
  URL: http://jenkins-server/github-webhook/
  ```

### Running Pipeline Manually
1. Dashboard → Select job
2. Build with Parameters
3. Configure branch, environment, etc.
4. Click "Build"
5. Monitor build progress in logs

### Pipeline Configuration Examples

#### Build Parameters
```groovy
parameters {
    choice(name: 'ENVIRONMENT', choices: ['development', 'staging', 'production'], description: 'Target environment')
    string(name: 'IMAGE_TAG', defaultValue: 'latest', description: 'Docker image tag')
    booleanParam(name: 'PUSH_TO_REGISTRY', defaultValue: false, description: 'Push image to Docker registry?')
}
```

#### Parallel Execution
```groovy
parallel {
    stage('Unit Tests') {
        steps {
            sh 'npm run test'
        }
    }
    stage('Lint') {
        steps {
            sh 'npm run lint'
        }
    }
}
```

#### Conditional Stages
```groovy
stage('Deploy Production') {
    when {
        branch 'main'
    }
    steps {
        sh 'docker push $DOCKER_IMAGE:latest'
    }
}
```

### Monitoring Pipeline

#### Console Output
```bash
# View build logs
http://jenkins-server/job/biochain-admin-pipeline/1/console

# Real-time logs
Follow build progress in browser
```

#### Build Artifacts
- Test reports: `target/test-results/`
- Docker images: Docker registry
- Build logs: Jenkins job history

#### Build Status
- ✅ Success - All stages passed
- ⚠️ Unstable - Tests passed but warnings present
- ❌ Failed - One or more stages failed

### Pipeline Best Practices

1. **Use Declarative over Scripted** when possible (simpler, more readable)
2. **Parallel Execution** for independent stages
3. **Caching** Docker layers to reduce build time
4. **Secrets Management** - Use Jenkins credentials, not hardcoded values
5. **Notifications** - Email/Slack on build status
6. **Cleanup** - Post-build cleanup of artifacts
7. **Versioning** - Tag Docker images with version numbers

---

## Production Deployment

### Pre-Deployment Checklist
- [ ] All tests passing locally
- [ ] Docker image built and tested
- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] Backup of current production created
- [ ] Deployment window scheduled

### Deployment via Jenkins
1. Ensure code merged to `main` branch
2. Jenkins pipeline automatically triggers
3. Build succeeds through stage 11 (Push to Registry)
4. Wait for manual approval at stage 12
5. Click "Proceed" to deploy to production
6. Monitor deployment logs

### Manual Deployment

#### Build Docker Image
```bash
docker build -t biochain-admin:1.0.0 .
```

#### Tag Image
```bash
docker tag biochain-admin:1.0.0 docker.io/username/biochain-admin:1.0.0
docker tag biochain-admin:1.0.0 docker.io/username/biochain-admin:latest
```

#### Push to Registry
```bash
docker login
docker push docker.io/username/biochain-admin:1.0.0
docker push docker.io/username/biochain-admin:latest
```

#### Deploy Container
```bash
docker pull docker.io/username/biochain-admin:1.0.0

docker run -d \
  --name biochain-admin \
  --restart always \
  -p 80:3000 \
  -e NODE_ENV=production \
  -e API_URL=https://api.biochain.com \
  docker.io/username/biochain-admin:1.0.0
```

#### Verify Deployment
```bash
# Check container status
docker ps | grep biochain-admin

# View logs
docker logs -f biochain-admin

# Test application
curl http://localhost:80
```

### Rollback Procedure
```bash
# Stop current container
docker stop biochain-admin

# Run previous version
docker run -d \
  --name biochain-admin \
  --restart always \
  -p 80:3000 \
  docker.io/username/biochain-admin:previous-tag

# Verify rollback
curl http://localhost:80
```

---

## Troubleshooting

### Cypress Tests

#### Tests Not Finding Elements
**Error:** `Timeout of 4000ms exceeded`

**Solutions:**
1. Verify data-cy attributes exist in HTML
2. Increase timeout: `cy.get('[data-cy="..."]', { timeout: 10000 })`
3. Check form visibility using dev tools
4. Ensure application is running on correct port

#### Chromium Not Installing
**Error:** `Error: Chromium not found`

**Solutions:**
1. Clear Cypress cache: `npx cypress cache clear`
2. Reinstall Cypress: `npm install --save-dev cypress`
3. Install system dependencies: `apt-get install -y chromium-browser` (Linux)
4. In Docker, ensure Chromium included in Dockerfile

#### Tests Timing Out
**Error:** `Timeout of 30000ms exceeded`

**Solutions:**
1. Check if development server is running
2. Verify `cypress.config.ts` baseUrl matches actual server
3. Increase timeout in test: `cy.visit('/', { timeout: 10000 })`
4. Check network connectivity

### Docker

#### Port Already in Use
**Error:** `bind: address already in use`

**Solutions:**
```bash
# Find process using port
lsof -i :4200

# Kill process
kill -9 <PID>

# Or use different port
docker run -p 4201:4200 ...
```

#### Docker Image Build Fails
**Error:** `COPY failed: file not found`

**Solutions:**
1. Ensure files exist before build: `ls -la`
2. Check `.dockerignore` not excluding needed files
3. Build with verbose output: `docker build --progress=plain .`
4. Verify Dockerfile paths are relative to build context

#### Container Exits Immediately
**Error:** `Container exits with code 1`

**Solutions:**
```bash
# Check logs
docker logs <container-id>

# Run with interactive terminal
docker run -it <image> /bin/sh

# Verify npm scripts in package.json
cat package.json | grep scripts
```

### Jenkins

#### Pipeline Job Not Found
**Error:** `Jenkinsfile not found`

**Solutions:**
1. Ensure Jenkinsfile in repository root
2. Check job configuration → Script Path: `Jenkinsfile`
3. Verify branch settings match repository
4. Rebuild from SCM

#### Docker Build Stage Fails
**Error:** `docker: command not found`

**Solutions:**
1. Ensure Jenkins agent has Docker installed
2. Add Jenkins user to docker group: `usermod -aG docker jenkins`
3. Restart Jenkins: `sudo systemctl restart jenkins`
4. Check Docker daemon running: `docker ps`

#### Credentials Not Found
**Error:** `could not find a credential provider`

**Solutions:**
1. Create credentials in Jenkins UI
2. Verify credential ID matches Jenkinsfile
3. Check credential has correct scope (Global)
4. Ensure Jenkins agent has credential access

#### Tests Fail in Jenkins But Pass Locally
**Error:** `Tests pass locally but fail in Jenkins`

**Solutions:**
1. Check Jenkins node environment: `echo $PATH`
2. Verify Node.js version: `node --version`
3. Check available disk space: `df -h`
4. Review complete build logs for actual error
5. Replicate Jenkins environment locally

### Application

#### Port 4200 Already in Use
```bash
# Find and kill process
lsof -i :4200
kill -9 <PID>

# Or use different port
ng serve --port 4201
```

#### Module Not Found Error
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Build Fails
```bash
# Clean build
ng clean
npm run build

# Check TypeScript errors
npx tsc --noEmit
```

---

## Additional Resources

- [Cypress Documentation](./cypress/README.md)
- [Docker Documentation](./DOCKER.md)
- [Jenkins Documentation](./JENKINS.md)
- [Test Setup Guide](./cypress/TEST-SETUP.md)
- [Angular CLI Documentation](https://angular.io/cli)
- [Docker Official Documentation](https://docs.docker.com)
- [Jenkins Official Documentation](https://www.jenkins.io/doc/)

---

## Support

For issues or questions:
1. Check Troubleshooting section above
2. Review relevant documentation file
3. Check build logs and error messages
4. Consult team documentation
5. Contact DevOps team for infrastructure issues
