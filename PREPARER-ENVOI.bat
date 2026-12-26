@echo off
cd /d "%~dp0"
if exist ".tools\node\node.exe" set "PATH=%~dp0.tools\node;%PATH%"
node server\export.js
if errorlevel 1 ( pause & exit /b 1 )
start "" "%~dp0a-envoyer-sur-github"
