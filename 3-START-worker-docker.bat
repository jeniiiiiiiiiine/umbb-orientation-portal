@echo off
title UMBB RabbitMQ Worker (Requires Docker RabbitMQ)
set "PATH=%LOCALAPPDATA%\Python\pythoncore-3.14-64\Scripts;%LOCALAPPDATA%\Python\bin;%PATH%"
cd /d "%~dp0django-worker"
python worker.py
pause
