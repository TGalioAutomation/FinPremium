pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  parameters {
    string(name: 'DEPLOY_TARGET', defaultValue: '', description: 'SSH target in form user@host (preferred). If empty, DEPLOY_HOST is used.')
    string(name: 'DEPLOY_HOST', defaultValue: '', description: 'Remote host/IP for deploy (e.g. app.example.com)')
    string(name: 'DEPLOY_PORT', defaultValue: '22', description: 'SSH port')
    string(name: 'DEPLOY_PATH', defaultValue: '/var/www/finpremium', description: 'Remote deploy root (will create releases/ + current symlink)')
    string(name: 'DEPLOY_RESTART_CMD', defaultValue: '', description: 'Optional remote restart command (e.g. "sudo systemctl restart finpremium")')
    booleanParam(name: 'BUILD_FRONTEND', defaultValue: true, description: 'Build react-app (npm ci && npm run build)')
  }

  environment {
    DEPLOY_SSH_CREDENTIALS_ID = 'finpremium-deploy-ssh'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Resolve Release Tag') {
      steps {
        script {
          String tagName = env.TAG_NAME
          if (!tagName?.trim()) {
            if (env.GIT_BRANCH?.startsWith('refs/tags/')) {
              tagName = env.GIT_BRANCH.replace('refs/tags/', '')
            } else if (env.BRANCH_NAME?.startsWith('tags/')) {
              tagName = env.BRANCH_NAME.replace('tags/', '')
            }
          }
          if (!tagName?.trim()) {
            currentBuild.description = 'No tag build (skipping deploy)'
            env.RELEASE_TAG = ''
            return
          }

          env.RELEASE_TAG = tagName.trim()
          currentBuild.description = "release ${env.RELEASE_TAG}"
        }
      }
    }

    stage('Ensure Latest Tag') {
      when {
        expression { return env.RELEASE_TAG?.trim() }
      }
      steps {
        script {
          String latest = sh(
            script: "git tag --list --sort=-v:refname | head -n 1",
            returnStdout: true
          ).trim()

          if (!latest) {
            error('No git tags found; cannot determine latest release tag.')
          }

          if (env.RELEASE_TAG != latest) {
            currentBuild.description = "tag ${env.RELEASE_TAG} is not latest (${latest})"
            error("Skipping deploy: ${env.RELEASE_TAG} is not the latest tag (${latest}).")
          }
        }
      }
    }

    stage('Build Frontend') {
      when {
        allOf {
          expression { return params.BUILD_FRONTEND }
          expression { return fileExists('react-app/package.json') }
        }
      }
      steps {
        dir('react-app') {
          sh 'npm ci'
          sh 'npm run build'
        }
      }
    }

    stage('Deploy') {
      when {
        expression { return env.RELEASE_TAG?.trim() }
      }
      steps {
        script {
          if (!params.DEPLOY_HOST?.trim()) {
            if (!params.DEPLOY_TARGET?.trim()) {
              error('DEPLOY_TARGET (user@host) or DEPLOY_HOST is required for deploy.')
            }
          }
          if (!params.DEPLOY_PATH?.trim()) {
            error('DEPLOY_PATH is required for deploy.')
          }
        }

        sshagent(credentials: [env.DEPLOY_SSH_CREDENTIALS_ID]) {
          sh '''
            set -euo pipefail

            RELEASE_DIR="${DEPLOY_PATH%/}/releases/${RELEASE_TAG}"
            CURRENT_LINK="${DEPLOY_PATH%/}/current"

            TARGET="${DEPLOY_TARGET:-${DEPLOY_HOST}}"
            SSH_OPTS="-p ${DEPLOY_PORT} -o StrictHostKeyChecking=no"

            ssh ${SSH_OPTS} "${TARGET}" "mkdir -p '${DEPLOY_PATH%/}/releases' '${RELEASE_DIR}'"

            rsync -az --delete \
              --exclude='.git/' \
              --exclude='**/.DS_Store' \
              --exclude='**/__pycache__/' \
              --exclude='backend/venv*/' \
              --exclude='backend/*.sqlite3' \
              --exclude='backend/db.sqlite3' \
              --exclude='db.sqlite3' \
              --exclude='react-app/node_modules/' \
              --exclude='output/' \
              --exclude='qa/' \
              -e "ssh ${SSH_OPTS}" \
              ./ "${TARGET}:${RELEASE_DIR}/"

            ssh ${SSH_OPTS} "${TARGET}" "ln -sfn '${RELEASE_DIR}' '${CURRENT_LINK}'"

            if [ -n "${DEPLOY_RESTART_CMD}" ]; then
              ssh ${SSH_OPTS} "${TARGET}" "cd '${CURRENT_LINK}' && ${DEPLOY_RESTART_CMD}"
            fi
          '''
        }
      }
    }
  }
}
