@echo off
chcp 65001 >nul
title USTAXONA - Avto Restavratsiya va Zombi Qochish
echo ============================================
echo   USTAXONA o'yinini ishga tushirish...
echo ============================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js topilmadi! Iltimos avval https://nodejs.org saytidan Node.js o'rnating.
  pause
  exit /b 1
)
if not exist "node_modules" (
  echo Kutubxonalar yuklanmoqda ^(npm install^)...
  call npm install
)
echo Brauzerda http://localhost:3000 manzili ochiladi...
start "" http://localhost:3000
call npm run dev
pause
