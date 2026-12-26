@echo off
cd /d "%~dp0"
title Portfolio Farid Errouh
if exist ".tools\node\node.exe" set "PATH=%~dp0.tools\node;%PATH%"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installez-le depuis https://nodejs.org puis relancez ce fichier.
  pause
  exit /b 1
)
if not exist "node_modules" call npm install
if not exist "client\dist\index.html" call npm run build
start "" /b cmd /c "ping -n 4 127.0.0.1 >nul & start http://localhost:5050"
echo Gardez cette fenetre ouverte pendant que vous utilisez le site.
node server\index.js
pause
