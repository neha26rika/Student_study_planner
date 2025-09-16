@echo off
echo Creating Study AI Assistant Project...

REM Create directory structure
mkdir backend\database
mkdir backend\routes  
mkdir backend\utils
mkdir backend\uploads
mkdir frontend\src\components
mkdir frontend\public

echo Directory structure created!

REM Setup backend
cd backend
echo Setting up backend...
npm init -y
npm install express cors multer sqlite3 pdf-parse openai dotenv uuid
npm install -D nodemon

REM Setup frontend  
cd ..\frontend
echo Setting up frontend...
call npx create-react-app . --template javascript
npm install axios react-dropzone lucide-react react-router-dom
npm install -D tailwindcss postcss autoprefixer
call npx tailwindcss init -p

cd ..
echo Setup complete! 
echo.
echo Next steps:
echo 1. Add your OpenAI API key to backend/.env
echo 2. Copy the code files from the guide
echo 3. Run the applications with: npm run dev
pause
