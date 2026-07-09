#!/usr/bin/env python3
"""Create build.cmd script"""

content = """@echo off
REM LucidWebCode Build Script for Windows

setlocal enabledelayedexpansion

set VERSION=1.0.0

echo.
echo [*] Building LucidWebCode v%VERSION%...
echo.

REM Clean previous builds
echo [~] Cleaning previous builds...
if exist dist rmdir /s /q dist
mkdir dist\\chrome
mkdir dist\\firefox

REM Copy files to both distributions
echo [+] Copying source files...
xcopy /I /E /Y src\\*.* dist\\chrome\\ >nul 2>&1
xcopy /I /E /Y src\\*.* dist\\firefox\\ >nul 2>&1

REM Apply correct manifests
echo [=] Applying manifest configurations...
copy /Y src\\manifest.chrome.json dist\\chrome\\manifest.json
copy /Y src\\manifest.firefox.json dist\\firefox\\manifest.json

REM Verify manifests were copied
echo [OK] Validating manifest files...
if not exist dist\\chrome\\manifest.json (
    echo ERROR: dist\\chrome\\manifest.json not found!
    exit /b 1
)
if not exist dist\\firefox\\manifest.json (
    echo ERROR: dist\\firefox\\manifest.json not found!
    exit /b 1
)

REM Validate manifests
if exist "%~dp0validate-manifest.js" (
    node "%~dp0validate-manifest.js" dist\\chrome\\manifest.json
    node "%~dp0validate-manifest.js" dist\\firefox\\manifest.json
)

REM Create ZIP archives
echo [#] Creating distribution packages...

if exist "%ProgramFiles%\\7-Zip\\7z.exe" (
    cd dist\\chrome
    "%ProgramFiles%\\7-Zip\\7z.exe" a -tzip "..\\lucidwebcode-chrome-%VERSION%.zip" * >nul 2>&1
    cd ..\\firefox
    "%ProgramFiles%\\7-Zip\\7z.exe" a -tzip "..\\lucidwebcode-firefox-%VERSION%.zip" * >nul 2>&1
    cd ..\\..
) else (
    powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('dist\\chrome', 'dist\\lucidwebcode-chrome-%VERSION%.zip')" >nul 2>&1
    powershell -NoProfile -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('dist\\firefox', 'dist\\lucidwebcode-firefox-%VERSION%.zip')" >nul 2>&1
)

echo.
echo [SUCCESS] Build complete!
echo.
echo [*] Output files:
echo    Chrome:  dist\\lucidwebcode-chrome-%VERSION%.zip
echo    Firefox: dist\\lucidwebcode-firefox-%VERSION%.zip
echo.
echo [READY] Ready to publish!
echo.
"""

with open('build.cmd', 'w') as f:
    f.write(content)

print("[OK] build.cmd created successfully")
