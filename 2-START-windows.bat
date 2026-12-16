@echo off
title UMBB Orientation Portal - Full Django Launcher
set "PATH=%LOCALAPPDATA%\Python\pythoncore-3.14-64\Scripts;%LOCALAPPDATA%\Python\bin;%PATH%"

echo Starting UMBB 100%% Django Microservices (Auth + API + UI)...

start "UMBB Auth Service - Django (4001)" cmd /k "cd /d "%~dp0django-auth" && python manage.py runserver 0.0.0.0:4001"
timeout /t 2 /nobreak >nul

start "UMBB API Service - Django (4000)" cmd /k "cd /d "%~dp0django-api" && python manage.py runserver 0.0.0.0:4000"
timeout /t 2 /nobreak >nul

start "UMBB Frontend UI - Django (8080)" cmd /k "cd /d "%~dp0ui-service" && python manage.py runserver 0.0.0.0:8080"
timeout /t 2 /nobreak >nul

start "" "http://localhost:8080/index.html"

echo.
echo ========================================================
echo  All Django services started!
echo  - Student Portal  : http://localhost:8080/index.html
echo  - Faculties Page  : http://localhost:8080/faculties.html
echo  - Campus Map      : http://localhost:8080/campus.html
echo  - FAQ             : http://localhost:8080/faq.html
echo  - Admin Console   : http://localhost:8080/admin.html
echo  - Swagger API     : http://localhost:4000/api/docs/
echo ========================================================
pause
