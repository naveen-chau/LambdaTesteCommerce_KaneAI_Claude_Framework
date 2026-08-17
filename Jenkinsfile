pipeline {
    agent any

    tools {
        nodejs 'node-lts'   // must match the name you gave in Manage Jenkins > Tools
    }

    options {
        timestamps()
        timeout(time: 20, unit: 'MINUTES')  //reduced timeout to 20 as we'll deal only with one browser chromium
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Install Playwright Browsers') {
            steps {
                bat 'npx playwright install --with-deps'
            }
        }

        stage('Run Tests') {
            steps {
                bat 'npx playwright test --project=chromium' //only run chromium project
            }
        }
    }

    post {
        always {
            publishHTML(target: [
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'playwright-report',
                reportFiles: 'index.html',
                reportName: 'Playwright HTML Report'
            ])
        }
        failure {
            echo 'Build failed — check console output above for the failing test.'
        }
    }
}