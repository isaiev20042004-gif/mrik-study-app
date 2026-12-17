@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0"
echo ============================================
echo   Запуск тренажера МРиК для iPhone (Wi-Fi)
echo ============================================
echo.
echo 1. Пересобираю приложение...
call npm run build
if errorlevel 1 (
  echo Ошибка сборки! Проверьте вывод выше.
  pause
  exit /b 1
)
echo.
echo 2. Откройте в Safari на iPhone (выберите адрес вашей Wi-Fi сети):
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
  set "ip=%%a"
  set "ip=!ip: =!"
  echo    http://!ip!:4173
)
echo.
echo 3. ПК и iPhone должны быть в одной Wi-Fi сети.
echo    В Safari: "Поделиться" -^> "На экран «Домой»".
echo    Чтобы остановить сервер, закройте это окно.
echo.
call npm run preview -- --host --port 4173
pause
