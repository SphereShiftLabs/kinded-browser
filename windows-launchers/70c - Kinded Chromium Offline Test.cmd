@echo off
setlocal
node "%~dp0Kinder\browser\chromium\smoke.cjs"
if errorlevel 1 pause
