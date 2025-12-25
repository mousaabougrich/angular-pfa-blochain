# Jenkins Pipeline Setup Guide

## Overview

This guide covers setting up the BioChain Admin Panel with Jenkins for CI/CD with Docker and E2E testing.

## Prerequisites

- Jenkins 2.361+ with Pipeline support
- Docker installed on Jenkins agent
- Node.js 20+ or 22+
- Git plugin configured
- Email plugin (optional)

## Jenkins Setup

### 1. Install Required Plugins

Go to **Manage Jenkins → Manage Plugins** and install:

```
- Pipeline
- Docker Pipeline
- Git
- Code Coverage API
- HTML Publisher
- Email Extension
- Blue Ocean (optional, for better UI)
- Timestamper
```

### 2. Create Jenkins Credentials

#### Docker Hub Credentials
1. Go to **Manage Jenkins → Manage Credentials**
2. Click **Add Credentials**
3. Type: Username with password
4. Username: `<your-docker-hub-username>`
5. Password: `<your-docker-hub-access-token>`
6. ID: `docker-hub-credentials`
7. Save

#### Git Credentials (if using private repo)
1. Same process as above
2. ID: `git-credentials`
3. Save

#### Email Credentials (optional)
1. Go to **Manage Jenkins → Configure System**
2. Find **Email Notification**
3. Configure SMTP settings

### 3. Create Jenkins Job

#### New Pipeline Job
1. Click **New Item**
2. Enter job name: `BioChain-Admin-Pipeline`
3. Select **Pipeline**
4. Click **OK**

#### Configure Pipeline
1. Under **Pipeline section**, select:
   - **Definition**: Pipeline script from SCM
   - **SCM**: Git
   - **Repository URL**: `https://github.com/your-repo/admin-panel.git`
   - **Branch**: `*/main`, `*/develop`
   - **Script Path**: `Jenkinsfile`

2. Click **Save**

### 4. Configure Build Triggers

**Build Triggers** section:
- ✅ **Poll SCM** (if GitHub webhook not available)
  - Schedule: `H/5 * * * *` (every 5 minutes)

OR

- ✅ **GitHub hook trigger for GITScm polling**
  - Requires GitHub webhook configuration

### 5. Jenkins Agent Configuration

If using multiple agents, configure labels:

```groovy
pipeline {
    agent {
        label 'docker && nodejs'
    }
}
```

Create agent with Docker:
1. Go to **Manage Jenkins → Manage Nodes**
2. Click **New Node**
3. Configure with labels: `docker` and `nodejs`

## Jenkinsfile Explanation

### Main Pipeline Structure

```groovy
pipeline {
    agent any  // Run on any available agent
    
    options {
        buildDiscarder()     // Keep only last 10 builds
        timeout()           // Max 1 hour runtime
        timestamps()        // Add timestamps to logs
    }
    
    environment {
        NODE_ENV = 'test'
        CI = 'true'
    }
    
    stages {
        // Build stages
    }
    
    post {
        // Cleanup and notifications
    }
}
```

### Stage Breakdown

#### 1. Checkout
```groovy
stage('Checkout') {
    steps {
        checkout scm  // Pull latest code
    }
}
```

#### 2. Install Dependencies
```groovy
stage('Install Dependencies') {
    steps {
        sh 'npm ci'  // Clean install (not npm install)
    }
}
```

#### 3. Build
```groovy
stage('Build') {
    steps {
        sh 'npm run build'
        archiveArtifacts artifacts: 'dist/**'
    }
}
```

#### 4. Unit Tests
```groovy
stage('Unit Tests') {
    steps {
        sh 'npm run test -- --watch=false --code-coverage'
        publishHTML([reportDir: 'coverage', ...])
    }
}
```

#### 5. Docker Build
```groovy
stage('Build Docker Image') {
    steps {
        sh '''
            docker build --target tester \
                -t ${DOCKER_IMAGE}:${GIT_COMMIT_SHORT} \
                .
        '''
    }
}
```

#### 6. E2E Tests
```groovy
stage('E2E Tests') {
    steps {
        sh '''
            docker run --rm \
                -v $(pwd)/cypress/screenshots:/app/cypress/screenshots \
                ${DOCKER_IMAGE}:${GIT_COMMIT_SHORT} \
                npm run e2e
        '''
    }
    post {
        always {
            publishHTML([reportDir: 'cypress/screenshots', ...])
        }
    }
}
```

#### 7. Conditional Deployment
```groovy
stage('Deploy to Production') {
    when {
        branch 'main'
    }
    input {
        message "Deploy to production?"
        ok "Deploy"
    }
    steps {
        sh 'echo "Deploying..."'
    }
}
```

## Best Practices

### 1. Use `npm ci` Instead of `npm install`
```bash
# In Jenkins
npm ci  # Clean install from package-lock.json
```

Benefits:
- Deterministic builds
- Faster than npm install
- Avoids version mismatches

### 2. Clean Workspace
```groovy
post {
    always {
        cleanWs()  // Remove workspace after build
    }
}
```

### 3. Archive Test Results
```groovy
archiveArtifacts artifacts: 'cypress/screenshots/**'
publishHTML([reportDir: 'coverage', ...])
```

### 4. Use Environment Variables
```groovy
environment {
    NODE_ENV = 'test'
    CI = 'true'
    DOCKER_IMAGE = 'biochain-admin'
}
```

Access in scripts:
```bash
echo ${DOCKER_IMAGE}
docker build -t ${DOCKER_IMAGE}:${BUILD_NUMBER} .
```

### 5. Parallel Execution
```groovy
parallel(
    'Unit Tests': {
        sh 'npm run test'
    },
    'Build': {
        sh 'npm run build'
    }
)
```

### 6. Error Handling
```groovy
post {
    failure {
        archiveArtifacts artifacts: 'cypress/screenshots/**'
        sh 'echo "Build failed"'
    }
}
```

### 7. Credentials Management
```groovy
withCredentials([
    usernamePassword(credentialsId: 'docker-hub-credentials',
                     usernameVariable: 'USER',
                     passwordVariable: 'PASS')
]) {
    sh 'echo $PASS | docker login -u $USER --password-stdin'
}
```

## Running the Pipeline

### Manual Trigger
1. Go to Jenkins job page
2. Click **Build Now**
3. View logs in **Console Output**

### Automatic Trigger
- Push to `main` or `develop` branch
- Jenkins polls or receives webhook notification
- Pipeline executes automatically

### Check Results
1. Click build number (e.g., #42)
2. View **Console Output** for detailed logs
3. Check **Published Reports**:
   - Code Coverage
   - Cypress Screenshots
   - Test Results

## Troubleshooting

### Build Fails on Docker Build
```bash
# Check Docker installation on agent
docker --version

# Check Jenkins user has Docker permissions
groups jenkins

# Add Jenkins user to docker group
sudo usermod -aG docker jenkins
```

### Out of Disk Space
```groovy
// In post section
post {
    always {
        sh 'docker system prune -f'  // Remove unused images
        sh 'df -h'                    // Check disk space
    }
}
```

### Tests Timeout
```groovy
timeout(time: 2, unit: 'HOURS') {
    // stages
}
```

### Credentials Not Found
```bash
# SSH into Jenkins server
sudo -u jenkins ls ~/.ssh/

# Check credentials store
sudo -u jenkins cat ~/.jenkins/credentials.xml
```

### Docker Network Issues
```groovy
sh '''
    docker network create jenkins-net || true
    docker run --network jenkins-net ...
'''
```

## Performance Tips

### 1. Docker Layer Caching
```dockerfile
# Order: less-frequently-changed files first
COPY package*.json ./
RUN npm ci
COPY . .
```

### 2. Build Cache
```groovy
sh '''
    docker build --build-arg BUILDKIT_INLINE_CACHE=1 \
        -t ${DOCKER_IMAGE}:${BUILD_NUMBER} \
        .
'''
```

### 3. Parallel Jobs
```groovy
parallel(
    'Unit Tests': { ... },
    'Build Docker': { ... }
)
```

### 4. Skip Steps Conditionally
```groovy
stage('Deploy') {
    when {
        branch 'main'
        // Only deploy from main branch
    }
    steps {
        sh './deploy.sh'
    }
}
```

## Advanced Configuration

### Multi-Branch Pipeline
For automatic branch detection:

1. Create **Multibranch Pipeline** job
2. Add repository
3. Jenkins auto-creates sub-jobs for each branch

### Distributed Builds
```groovy
pipeline {
    agent {
        node {
            label 'docker && nodejs'
            customWorkspace '/workspace/biochain-admin'
        }
    }
}
```

### Webhooks

#### GitHub Webhook
1. Go to GitHub repo → Settings → Webhooks
2. Click **Add webhook**
3. Payload URL: `https://jenkins.example.com/github-webhook/`
4. Events: Push events
5. Save

#### GitLab Webhook
1. Project → Settings → Integrations
2. Add Jenkins integration
3. Jenkins URL: `https://jenkins.example.com`
4. Project name: `BioChain-Admin-Pipeline`

## Notifications

### Email Notification
```groovy
post {
    failure {
        emailext(
            subject: "Jenkins Build Failed: ${JOB_NAME} #${BUILD_NUMBER}",
            body: '''
                Build failed!
                Check logs at: ${BUILD_URL}
            ''',
            to: 'dev-team@example.com'
        )
    }
}
```

### Slack Notification
1. Install Slack Plugin
2. Configure Slack workspace
3. Add to pipeline:

```groovy
post {
    failure {
        slackSend(
            channel: '#build-notifications',
            color: 'danger',
            message: "Build failed: ${JOB_NAME} #${BUILD_NUMBER}"
        )
    }
}
```

## Metrics & Reporting

### View Reports
1. Click job → Build number
2. Scroll to **Published Reports**
3. View coverage, screenshots, etc.

### Build Trends
1. Go to job main page
2. Left sidebar shows trends
3. Click graph to drill down

### Archive Artifacts
- Automatically retained based on policy
- Default: keep 10 builds
- Customize in `buildDiscarder` option

## Security

### 1. Use Credentials
- Never hardcode secrets
- Use Jenkins credentials store
- Reference via `credentialsId`

### 2. Scan Credentials
```groovy
sh 'docker scan ${DOCKER_IMAGE}:latest || true'
```

### 3. Sign Images
```groovy
withEnv(['DOCKER_CONTENT_TRUST=1']) {
    sh 'docker push ${DOCKER_IMAGE}:latest'
}
```

### 4. Build Secrets
```groovy
withCredentials([string(credentialsId: 'api-key', variable: 'API_KEY')]) {
    sh 'npm run build -- --api-key=$API_KEY'
}
```

## Useful Jenkins Commands

```bash
# View Jenkins logs
tail -f /var/log/jenkins/jenkins.log

# Reload configuration
curl -X POST http://localhost:8080/reload

# Restart Jenkins
sudo systemctl restart jenkins

# Check agent connection
curl http://localhost:8080/computer/api/json
```

## References

- [Jenkins Documentation](https://www.jenkins.io/doc/)
- [Jenkins Pipeline](https://www.jenkins.io/doc/book/pipeline/)
- [Blue Ocean](https://www.jenkins.io/doc/book/blueocean/)
- [Docker with Jenkins](https://www.jenkins.io/doc/book/installing-jenkins/docker/)
