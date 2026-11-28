@echo off
title Iniciar aplicacion

echo Iniciando backend...
if exist "%~dp0backend\mvnw.cmd" (
    start "Backend Spring Boot" /D "%~dp0backend" cmd /k "mvnw.cmd spring-boot:run"
) else (
    start "Backend Spring Boot" /D "%~dp0backend" cmd /k "mvn spring-boot:run"
)

echo Iniciando frontend...
start "Frontend React" /D "%~dp0frontend" cmd /k "npm run dev"

echo Aplicacion iniciada.
