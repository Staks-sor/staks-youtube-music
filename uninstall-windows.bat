@echo off
setlocal
cd /d "%~dp0"
call npm install || goto :failed
call npm run uninstall:mod -- %* || goto :failed
echo Uninstall finished.
pause
exit /b 0
:failed
echo Uninstall failed. Close Hackhub and try again.
pause
exit /b 1
