@echo off
setlocal
title GestorGastos

echo Iniciando GestorGastos...

REM Comprobar frontend
if not exist "%~dp0frontend\package.json" (
    echo No se encuentra el frontend.
    pause
    exit /b 1
)

REM Comprobar dependencias
if not exist "%~dp0frontend\node_modules" (
    echo Faltan las dependencias de Node.js.
    pause
    exit /b 1
)

REM Iniciar backend
start "GestorGastos - Backend" cmd /k "cd /d "%~dp0backend" && mvnw spring-boot:run"

REM Iniciar frontend
start "GestorGastos - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run desktop:dev"

echo.
echo GestorGastos iniciado.
endlocal
