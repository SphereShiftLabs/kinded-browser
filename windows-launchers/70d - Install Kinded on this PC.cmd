@echo off
setlocal
echo Builds the Kinded installer from the newest code, then installs Kinded for this Windows user.
echo No admin needed. Not signed yet. Remove it any time from Settings ^> Apps ^> Installed apps ^> Kinded.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Kinder\browser\chromium\installer\build-package.ps1"
if errorlevel 1 goto fail
for /f "usebackq delims=" %%v in (`powershell -NoProfile -Command "(Get-Content '%~dp0Kinder\browser\chromium\kinded-core\manifest.json' -Raw | ConvertFrom-Json).version"`) do set VER=%%v
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Kinder\browser\chromium\dist\Kinded-%VER%\install.ps1"
if errorlevel 1 goto fail
pause
exit /b 0
:fail
echo Something went wrong. Nothing was changed if the copy step did not finish.
pause
exit /b 1
