@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || goto :missing_node
where npm >nul 2>&1 || goto :missing_node
call npm install || goto :failed
call npm run build || goto :failed
call npm run install:mod -- %* || goto :failed
echo.
echo Installation finished. Start Hackhub from Steam.
pause
exit /b 0
:missing_node
echo Node.js 18 or newer is required: https://nodejs.org/
pause
exit /b 1
:failed
echo Installation failed. Close Hackhub and try again.
pause
exit /b 1
