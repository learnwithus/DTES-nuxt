pipeline {
    agent { label 'main' }
    options { disableConcurrentBuilds() }
    stages {
        stage('Configure deployment') {
            steps {
                script {
                    def branch = env.BRANCH_NAME ?: env.GIT_LOCAL_BRANCH ?: env.GIT_BRANCH?.replaceFirst('^origin/', '')
                    def betaDirectory = 'beta.stigma.vchlearn.ca'
                    env.STAGING = 'true'
                    env.DTES_DEPLOY_DIRECTORY = ''

                    if (!env.CHANGE_ID && branch == 'beta') {
                        env.DTES_DEPLOY_DIRECTORY = betaDirectory
                    } else if (!env.CHANGE_ID && branch == 'master') {
                        def directory = env.SERVER_DEPLOY_DIRECTORY?.trim()
                        if (!directory || !(directory ==~ /[A-Za-z0-9][A-Za-z0-9._-]*/) || directory == betaDirectory) {
                            error('Set SERVER_DEPLOY_DIRECTORY to the production directory name under /home/vchlearn.')
                        }
                        env.DTES_DEPLOY_DIRECTORY = directory
                        env.STAGING = 'false'
                    }
                }
            }
        }
        stage('Build') {
            steps {
                nodejs(nodeJSInstallationName: 'Node 14') {
                    sh '''
                        set -eu
                        tools=$(mktemp -d)
                        trap 'rm -rf "$tools"' EXIT
                        npm install --prefix "$tools" --no-package-lock --no-audit --no-fund node@24.22.2 npm@11.6.2
                        export PATH="$tools/node_modules/.bin:$PATH"
                        node --version
                        npm --version
                        npm ci
                        npm run generate
                        homepage=.output/public/index.html
                        test -s "$homepage"
                        if [ "$STAGING" = true ]; then
                            grep -q 'name="robots" content="noindex, nofollow"' "$homepage"
                        elif grep -q 'name="robots" content="[^"]*noindex' "$homepage"; then
                            echo 'Production homepage must allow indexing.' >&2
                            exit 1
                        fi
                    '''
                }
                dir('.output/public') {
                    stash name: 'website', includes: '**/*'
                }
            }
        }
        stage('Deploy') {
            when {
                beforeAgent true
                expression { return !!env.DTES_DEPLOY_DIRECTORY }
            }
            agent { label 'vchlearn' }
            options { skipDefaultCheckout() }
            steps {
                dir('website-dist') {
                    deleteDir()
                    unstash 'website'
                    sh '''
                        set -eu
                        destination="/home/vchlearn/${DTES_DEPLOY_DIRECTORY:?Missing deploy directory}"
                        test -d "$destination"
                        test "$(cd "$destination" && pwd -P)" = "$destination"
                        test -s index.html
                        rsync -a --delay-updates --delete-delay --exclude='cgi-bin' --exclude='.htaccess' --exclude='.well-known' ./ "$destination/"
                    '''
                }
            }
        }
    }
}
