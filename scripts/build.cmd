@echo off
cd /d "%~dp0\.."

echo [*] Building LucidWebCode v1.0.0...

if exist dist rmdir /s /q dist >nul 2>&1
mkdir dist\chrome >nul 2>&1
mkdir dist\firefox >nul 2>&1

echo [+] Copying files...
xcopy /I /E /Y src dist\chrome\ >nul 2>&1
xcopy /I /E /Y src dist\firefox\ >nul 2>&1

echo [=] Applying manifests...
copy /Y src\manifest.chrome.json dist\chrome\manifest.json >nul 2>&1
copy /Y src\manifest.firefox.json dist\firefox\manifest.json >nul 2>&1

if not exist dist\chrome\manifest.json (
    echo ERROR: dist\chrome\manifest.json not found
    exit /b 1
)
if not exist dist\firefox\manifest.json (
    echo ERROR: dist\firefox\manifest.json not found
    exit /b 1
)

echo [#] Creating packages: .zip for Chrome, .xpi for Firefox...
python "%~dp0package.py"
if errorlevel 1 (
    echo ERROR: packaging failed
    exit /b 1
)

echo.
echo [SUCCESS] Build complete!
echo    Chrome:  dist\lucidwebcode-chrome-1.0.0.zip
echo    Firefox: dist\lucidwebcode-firefox-1.0.0.xpi
