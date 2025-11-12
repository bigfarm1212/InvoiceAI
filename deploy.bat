@echo off
echo Initializing Git repository...
git init
echo Adding files to repository...
git add .
echo Creating initial commit...
git commit -m "Initial commit for Vercel deployment"
echo.
echo Repository initialized successfully!
echo.
echo Next steps:
echo 1. Create a new repository on GitHub, GitLab, or Bitbucket
echo 2. Follow the instructions to push your local repository to the remote
echo 3. Go to vercel.com and import your repository
echo 4. Configure environment variables as described in DEPLOYMENT.md
echo.
pause