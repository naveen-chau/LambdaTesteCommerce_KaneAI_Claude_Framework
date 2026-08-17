pipeline {
    agent any

    tools {
        nodejs 'node-lts'
    }

    options {
        timestamps()
        timeout(time: 20, unit: 'MINUTES')
    }

    parameters {
        booleanParam(name: 'RUN_LAST_FAILED', defaultValue: false, description: 'Only re-run tests that failed in the previous build')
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
                bat 'npx playwright install --with-deps chromium'
            }
        }

        stage('Run Tests') {
            steps {
                script {
                    def testCommand = params.RUN_LAST_FAILED
                        ? 'npx playwright test --project=chromium --last-failed'
                        : 'npx playwright test --project=chromium'
                    bat testCommand
                }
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