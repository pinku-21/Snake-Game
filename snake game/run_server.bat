@echo off
REM Cyber Snake Multiplayer Server Launcher
REM This script starts the WebSocket server for multiplayer mode

echo.
echo =====================================
echo  🐍 CYBER SNAKE MULTIPLAYER SERVER 🐍
echo =====================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ERROR: Node.js is not installed!
    echo.
    echo Download Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Check if npm packages are installed
if not exist "node_modules" (
    echo Installing dependencies...
    echo.
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo ERROR: Failed to install dependencies!
        pause
        exit /b 1
    )
)

REM Start the server
echo Starting server...
echo.
echo ╔═════════════════════════════════════╗
echo ║ Server is running on port 3000      ║
echo ║                                     ║
echo ║ Open game at:                       ║
echo ║ http://localhost:5500/index.html    ║
echo ║                                     ║
echo ║ Or use Live Server extension in VS  ║
echo ║ in Code to start the web server     ║
echo ╚═════════════════════════════════════╝
echo.

call node server.js

pause
