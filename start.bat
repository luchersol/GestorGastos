@echo off
setlocal
title GestorGastos

cd /d "%~dp0frontend"
if not exist "package.json" (
    echo No se encontro la carpeta de la aplicacion.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Faltan las dependencias de Node.js. Ejecuta "npm install" en la carpeta frontend.
    pause
    exit /b 1
)

echo Iniciando GestorGastos...
call npm run desktop:dev
if errorlevel 1 (
    echo.
    echo No se pudo iniciar GestorGastos. Revisa los requisitos y el error anterior.
    pause
    exit /b 1
)

endlocal
