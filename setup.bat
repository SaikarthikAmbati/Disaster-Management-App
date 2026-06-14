@echo off
REM DisasterLink Backend Setup Script for Windows

echo.
echo 🚀 DisasterLink Backend Setup
echo ==============================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js v16 or higher.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✅ Node.js %NODE_VERSION% detected
echo.

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm is not installed.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm -v') do set NPM_VERSION=%%i
echo ✅ npm %NPM_VERSION% detected
echo.

REM Check .env file
if not exist ".env" (
    echo 📝 Creating .env file from .env.example...
    copy .env.example .env
    echo ✅ .env file created
    echo.
    echo ⚠️  Please edit .env with your database credentials:
    echo    DATABASE_URL=postgresql://user:password@localhost:5432/disasterlink
    echo.
    pause
)

REM Install dependencies
echo 📦 Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)
echo ✅ Dependencies installed
echo.

REM Generate Prisma client
echo 🔧 Generating Prisma client...
call npx prisma generate
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to generate Prisma client
    pause
    exit /b 1
)
echo ✅ Prisma client generated
echo.

REM Run migrations
echo 🗄️  Running database migrations...
echo This will create all tables in your PostgreSQL database
pause
call npx prisma migrate dev --name init
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to run migrations
    pause
    exit /b 1
)
echo ✅ Database migrations completed
echo.

REM Seed data
echo 🌱 Seeding demo data...
pause
call npm run seed
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  Failed to seed data - you can seed later with: npm run seed
)
echo ✅ Demo data seeded
echo.

echo 🎉 Setup complete!
echo.
echo 📝 Test Credentials:
echo    Admin Phone: +919876543210, PIN: 1234
echo    Volunteer Phone: +919876543215, PIN: 1234
echo.
echo 🚀 To start the server, run:
echo    npm start
echo.
echo 📚 API will be available at: http://localhost:3000
echo 📖 See README.md for complete documentation
echo.
pause
