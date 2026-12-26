@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  py -3 -I -X utf8 "%~dp0install.py" %*
) else (
  python -I -X utf8 "%~dp0install.py" %*
)
if errorlevel 1 (
 echo Installation reported an error. Read the message above.
 pause
 exit /b 1
)
echo Done. Refresh the skills list or open a new chat.
pause
