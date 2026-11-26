@echo off
chcp 65001 >nul
title Kulturel Miras 3D Gezi
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js bulunamadi. Lutfen https://nodejs.org adresinden Node.js kurun.
  pause
  exit /b
)
start "" http://localhost:8080
node sunucu.js
pause
