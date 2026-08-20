@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if %errorlevel%==0 (
  set "PYTHON_LAUNCHER=py -3"
) else (
  where python >nul 2>&1 || exit /b 1
  set "PYTHON_LAUNCHER=python"
)
if not exist .ytmusic-bridge-venv %PYTHON_LAUNCHER% -m venv .ytmusic-bridge-venv
if errorlevel 1 exit /b 1
call .ytmusic-bridge-venv\Scripts\activate.bat
python -c "import ytmusicapi, yt_dlp, requests" >nul 2>&1 || python -m pip install --upgrade pip
python -c "import ytmusicapi, yt_dlp, requests" >nul 2>&1 || python -m pip install -r companion\requirements.txt
if errorlevel 1 exit /b 1
if not exist bridge-data\cache mkdir bridge-data\cache
if not exist bridge-data\thumbs mkdir bridge-data\thumbs
if "%YTMUSIC_BROWSER%"=="" set YTMUSIC_BROWSER=chrome
set "PARENT_ARG="
if not "%YTMUSIC_PARENT_PID%"=="" set "PARENT_ARG=--parent-pid %YTMUSIC_PARENT_PID%"
python companion\bridge.py --dir "%CD%\bridge-data" --browser "%YTMUSIC_BROWSER%" %PARENT_ARG%
endlocal
