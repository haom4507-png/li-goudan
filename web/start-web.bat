@echo off
chcp 65001 >nul
echo.
echo 🐕 李狗蛋 Web UI 启动器
echo ================================
echo.
echo 正在启动 Web UI...
echo.

cd /d "%~dp0"
node server.js

pause