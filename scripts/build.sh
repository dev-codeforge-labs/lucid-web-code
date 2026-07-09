#!/bin/bash

# LucidWebCode Build Script (Linux/macOS)
# Builds extension for Chrome and Firefox

set -e

VERSION="1.0.0"
CHROME_VERSION="$VERSION"
FIREFOX_VERSION="$VERSION"

echo ""
echo "🔨 Building LucidWebCode v${VERSION}..."
echo ""

# Clean
echo "🗑️ Cleaning previous builds..."
rm -rf dist/
mkdir -p dist/chrome
mkdir -p dist/firefox

# Copy shared files
echo "📋 Copying shared files..."
cp -r src/popup.* dist/chrome/
cp -r src/popup.* dist/firefox/
cp -r src/content-script.js dist/chrome/
cp -r src/content-script.js dist/firefox/
cp -r src/background.js dist/chrome/
cp -r src/background.js dist/firefox/
cp -r src/analyzer.js dist/chrome/
cp -r src/analyzer.js dist/firefox/
cp -r src/analyzer-worker.js dist/chrome/
cp -r src/analyzer-worker.js dist/firefox/
cp -r src/patterns.js dist/chrome/
cp -r src/patterns.js dist/firefox/
cp -r src/icons dist/chrome/
cp -r src/icons dist/firefox/
cp -r src/_locales dist/chrome/
cp -r src/_locales dist/firefox/
cp -r src/utils dist/chrome/
cp -r src/utils dist/firefox/

# Apply manifests
echo "📝 Applying manifest configurations..."
cp src/manifest.chrome.json dist/chrome/manifest.json
cp src/manifest.firefox.json dist/firefox/manifest.json

# Validate manifests
echo "✓ Validating Chrome manifest..."
node scripts/validate-manifest.js dist/chrome/manifest.json

echo "✓ Validating Firefox manifest..."
node scripts/validate-manifest.js dist/firefox/manifest.json

# Create archives
echo "📦 Creating distribution packages..."
cd dist/chrome
zip -r -q "lucidwebcode-chrome-${CHROME_VERSION}.zip" .
mv "lucidwebcode-chrome-${CHROME_VERSION}.zip" ../
cd ../firefox
zip -r -q "lucidwebcode-firefox-${FIREFOX_VERSION}.zip" .
mv "lucidwebcode-firefox-${FIREFOX_VERSION}.zip" ../
cd ../..

echo ""
echo "✅ Build complete!"
echo ""
echo "📍 Output locations:"
echo "   Chrome:  dist/lucidwebcode-chrome-${CHROME_VERSION}.zip"
echo "   Firefox: dist/lucidwebcode-firefox-${FIREFOX_VERSION}.zip"
echo ""
echo "📍 Unpacked directories:"
echo "   Chrome:  dist/chrome/"
echo "   Firefox: dist/firefox/"
echo ""
echo "🚀 Ready to publish!"
echo ""
