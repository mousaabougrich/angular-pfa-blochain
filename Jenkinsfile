pipeline {
    agent any
    
    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 1, unit: 'HOURS')
        timestamps()
    }
    
    environment {
        NODE_ENV = 'test'
        CI = 'true'
        DOCKER_REGISTRY = 'docker.io'
        DOCKER_IMAGE = 'biochain-admin'
        DOCKER_CREDENTIALS = credentials('docker-hub-credentials')
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    sh 'git log -1 --pretty=%B > git-commit-msg.txt'
                    env.GIT_COMMIT_MSG = readFile('git-commit-msg.txt').trim()
                    env.GIT_COMMIT_SHORT = sh(returnStdout: true, script: 'git rev-parse --short HEAD').trim()
                }
            }
        }
        
        stage('Setup') {
            steps {
                script {
                    echo "========== Environment Info =========="
                    sh '''
                        node --version
                        npm --version
                        docker --version
                    '''
                }
            }
        }
        
        stage('Install Dependencies') {
            steps {
                script {
                    echo "========== Installing Dependencies =========="
                    sh 'npm ci'
                }
            }
        }
        
        stage('Lint') {
            steps {
                script {
                    echo "========== Linting Code =========="
                    sh 'npm run lint --if-present || true'
                }
            }
        }
        
        stage('Build') {
            steps {
                script {
                    echo "========== Building Application =========="
                    sh 'npm run build'
                }
                archiveArtifacts artifacts: 'dist/**', allowEmptyArchive: false
            }
        }
        
        stage('Unit Tests') {
            steps {
                script {
                    echo "========== Running Unit Tests =========="
                    sh 'npm run test -- --watch=false --code-coverage || true'
                }
                publishHTML([
                    reportDir: 'coverage',
                    reportFiles: 'index.html',
                    reportName: 'Code Coverage Report'
                ])
                publishCoverage adapters: [istanbulCoberturaAdapter('coverage/lcov.info')]
            }
        }
        
        stage('Build Docker Image') {
            steps {
                script {
                    echo "========== Building Docker Image =========="
                    sh '''
                        docker build --build-arg BUILDKIT_INLINE_CACHE=1 \
                            -t ${DOCKER_IMAGE}:${GIT_COMMIT_SHORT} \
                            -t ${DOCKER_IMAGE}:latest \
                            --target tester \
                            .
                    '''
                }
            }
        }
        
        stage('E2E Tests') {
            steps {
                script {
                    echo "========== Running E2E Tests =========="
                    sh '''
                        docker run --rm \
                            -v $(pwd)/cypress/screenshots:/app/cypress/screenshots \
                            -v $(pwd)/cypress/videos:/app/cypress/videos \
                            ${DOCKER_IMAGE}:${GIT_COMMIT_SHORT} \
                            npm run e2e
                    '''
                }
            }
            post {
                always {
                    publishHTML([
                        reportDir: 'cypress/screenshots',
                        reportFiles: 'index.html',
                        reportName: 'Cypress Screenshots',
                        allowMissing: true
                    ])
                    archiveArtifacts artifacts: 'cypress/screenshots/**', allowEmptyArchive: true
                    archiveArtifacts artifacts: 'cypress/videos/**', allowEmptyArchive: true
                }
            }
        }
        
        stage('Security Scan') {
            steps {
                script {
                    echo "========== Docker Security Scan =========="
                    sh '''
                        docker scan ${DOCKER_IMAGE}:${GIT_COMMIT_SHORT} || true
                    '''
                }
            }
        }
        
        stage('Build Production Image') {
            when {
                branch 'main'
            }
            steps {
                script {
                    echo "========== Building Production Docker Image =========="
                    sh '''
                        docker build --build-arg BUILDKIT_INLINE_CACHE=1 \
                            -t ${DOCKER_IMAGE}:${GIT_COMMIT_SHORT} \
                            -t ${DOCKER_IMAGE}:latest \
                            --target production \
                            .
                    '''
                }
            }
        }
        
        stage('Push to Registry') {
            when {
                branch 'main'
            }
            steps {
                script {
                    echo "========== Pushing Docker Image to Registry =========="
                    sh '''
                        echo $DOCKER_CREDENTIALS_PSW | docker login -u $DOCKER_CREDENTIALS_USR --password-stdin
                        docker tag ${DOCKER_IMAGE}:${GIT_COMMIT_SHORT} ${DOCKER_CREDENTIALS_USR}/${DOCKER_IMAGE}:${GIT_COMMIT_SHORT}
                        docker tag ${DOCKER_IMAGE}:latest ${DOCKER_CREDENTIALS_USR}/${DOCKER_IMAGE}:latest
                        docker push ${DOCKER_CREDENTIALS_USR}/${DOCKER_IMAGE}:${GIT_COMMIT_SHORT}
                        docker push ${DOCKER_CREDENTIALS_USR}/${DOCKER_IMAGE}:latest
                        docker logout
                    '''
                }
            }
        }
        
        stage('Deploy to Staging') {
            when {
                branch 'develop'
            }
            steps {
                script {
                    echo "========== Deploying to Staging =========="
                    // Update with your staging deployment logic
                    sh '''
                        echo "Deploying to staging environment..."
                        # docker-compose -f docker-compose.staging.yml up -d
                    '''
                }
            }
        }
        
        stage('Deploy to Production') {
            when {
                branch 'main'
            }
            input {
                message "Deploy to production?"
                ok "Deploy"
            }
            steps {
                script {
                    echo "========== Deploying to Production =========="
                    // Update with your production deployment logic
                    sh '''
                        echo "Deploying to production environment..."
                        # docker-compose -f docker-compose.prod.yml up -d
                    '''
                }
            }
        }
    }
    
    post {
        always {
            script {
                echo "========== Cleanup =========="
                cleanWs(
                    deleteDirs: true,
                    patterns: [
                        [pattern: 'node_modules/', type: 'INCLUDE'],
                        [pattern: 'dist/', type: 'INCLUDE']
                    ]
                )
            }
        }
        success {
            script {
                echo "========== Pipeline Success =========="
                // Send success notification
                // mail(
                //     subject: "Jenkins Build Success: ${JOB_NAME} #${BUILD_NUMBER}",
                //     body: "Build succeeded.\n\nCheck console output at ${BUILD_URL}",
                //     to: "dev-team@example.com"
                // )
            }
        }
        failure {
            script {
                echo "========== Pipeline Failed =========="
                archiveArtifacts artifacts: 'cypress/screenshots/**', allowEmptyArchive: true
                // Send failure notification
                // mail(
                //     subject: "Jenkins Build Failed: ${JOB_NAME} #${BUILD_NUMBER}",
                //     body: "Build failed.\n\nCheck console output at ${BUILD_URL}",
                //     to: "dev-team@example.com"
                // )
            }
        }
    }
}
