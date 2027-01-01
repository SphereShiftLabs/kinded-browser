@echo off
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Kinder\browser\chromium\setup-runtime.ps1"
if errorlevel 1 pause
