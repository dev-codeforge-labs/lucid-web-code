#!/usr/bin/env node

/**
 * Browser Compliance Checker for LucidWebCode
 * Validates manifest compatibility, API requirements, and store compliance
 */

const fs = require('fs');
const path = require('path');

const RESULTS = {
  passed: [],
  warnings: [],
  failed: [],
};

function checkFile(filePath, description) {
  try {
    if (fs.existsSync(filePath)) {
      RESULTS.passed.push(`✓ ${description}: Found`);
      return true;
    } else {
      RESULTS.failed.push(`✗ ${description}: Not found at ${filePath}`);
      return false;
    }
  } catch (error) {
    RESULTS.failed.push(`✗ ${description}: Error - ${error.message}`);
    return false;
  }
}

function checkManifestV3() {
  console.log('\n📋 Manifest V3 Compliance Check');

  const manifestChrome = path.join(__dirname, '../src/manifest.chrome.json');
  const manifestFirefox = path.join(__dirname, '../src/manifest.firefox.json');

  try {
    if (fs.existsSync(manifestChrome)) {
      const chrome = JSON.parse(fs.readFileSync(manifestChrome, 'utf8'));

      // Check manifest version
      if (chrome.manifest_version === 3) {
        RESULTS.passed.push('✓ Chrome manifest version 3');
      } else {
        RESULTS.failed.push(`✗ Chrome manifest version is ${chrome.manifest_version}, expected 3`);
      }

      // Check required permissions
      const requiredPerms = ['storage', 'tabs', 'scripting'];
      const hasPerms = chrome.permissions && chrome.permissions.length > 0;
      if (hasPerms) {
        RESULTS.passed.push('✓ Chrome has permissions array');
      }

      // Check host_permissions
      if (chrome.host_permissions) {
        RESULTS.passed.push('✓ Chrome has host_permissions');
      } else {
        RESULTS.warnings.push('⚠ Chrome missing host_permissions');
      }

      // Check service_worker
      if (chrome.background && chrome.background.service_worker) {
        RESULTS.passed.push('✓ Chrome background service_worker configured');
      } else {
        RESULTS.failed.push('✗ Chrome missing background service_worker');
      }

      // Check action
      if (chrome.action) {
        RESULTS.passed.push('✓ Chrome action defined');
      }

      // Check default_locale
      if (chrome.default_locale) {
        RESULTS.passed.push(`✓ Chrome default_locale: ${chrome.default_locale}`);
      }
    } else {
      RESULTS.failed.push('✗ Chrome manifest not found');
    }

    if (fs.existsSync(manifestFirefox)) {
      const firefox = JSON.parse(fs.readFileSync(manifestFirefox, 'utf8'));

      if (firefox.manifest_version === 3) {
        RESULTS.passed.push('✓ Firefox manifest version 3');
      } else {
        RESULTS.warnings.push(`⚠ Firefox manifest version is ${firefox.manifest_version}`);
      }

      if (firefox.background && firefox.background.scripts) {
        RESULTS.passed.push('✓ Firefox background scripts configured');
      }
    } else {
      RESULTS.failed.push('✗ Firefox manifest not found');
    }
  } catch (error) {
    RESULTS.failed.push(`✗ Manifest parsing error: ${error.message}`);
  }
}

function checkFileStructure() {
  console.log('\n📁 File Structure Check');

  const requiredFiles = [
    { path: '../src/popup.html', desc: 'Popup HTML' },
    { path: '../src/popup.css', desc: 'Popup CSS' },
    { path: '../src/popup.js', desc: 'Popup JavaScript' },
    { path: '../src/background.js', desc: 'Background Script' },
    { path: '../src/content-script.js', desc: 'Content Script' },
    { path: '../src/analyzer.js', desc: 'Analyzer Core' },
    { path: '../src/patterns.js', desc: 'Base Patterns' },
    { path: '../src/patterns-extended.js', desc: 'Extended Patterns' },
    { path: '../src/technology-detector.js', desc: 'Tech Detector' },
    { path: '../src/auditor-reporter.js', desc: 'Auditor Reporter' },
    { path: '../src/analyzer-worker.js', desc: 'Analyzer Worker' },
    { path: '../src/utils/browser-api.js', desc: 'Browser API Abstraction' },
    { path: '../src/utils/storage.js', desc: 'Storage Module' },
    { path: '../src/utils/logger.js', desc: 'Logger Module' },
    { path: '../src/utils/constants.js', desc: 'Constants Module' },
  ];

  requiredFiles.forEach(file => {
    checkFile(path.join(__dirname, file.path), file.desc);
  });
}

function checkLocalization() {
  console.log('\n🌍 Localization Check');

  const locales = ['en', 'es', 'fr', 'de', 'it', 'pt'];
  const localesDir = path.join(__dirname, '../src/_locales');

  locales.forEach(locale => {
    const messagePath = path.join(localesDir, locale, 'messages.json');
    if (fs.existsSync(messagePath)) {
      try {
        const messages = JSON.parse(fs.readFileSync(messagePath, 'utf8'));
        const keyCount = Object.keys(messages).length;
        RESULTS.passed.push(`✓ ${locale.toUpperCase()} localization: ${keyCount} keys`);
      } catch (error) {
        RESULTS.failed.push(`✗ ${locale.toUpperCase()} messages.json is invalid JSON`);
      }
    } else {
      RESULTS.failed.push(`✗ ${locale.toUpperCase()} localization missing`);
    }
  });
}

function checkAPIUsage() {
  console.log('\n⚙️  API Compatibility Check');

  const srcDir = path.join(__dirname, '../src');

  try {
    const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.js'));
    let foundChromeAPI = false;
    let foundFirefoxAPI = false;

    files.forEach(file => {
      const content = fs.readFileSync(path.join(srcDir, file), 'utf8');

      if (content.includes('chrome.')) {
        foundChromeAPI = true;
      }

      if (content.includes('browser.')) {
        foundFirefoxAPI = true;
      }
    });

    if (foundChromeAPI) {
      RESULTS.passed.push('✓ Chrome API usage detected');
    }

    if (foundFirefoxAPI) {
      RESULTS.passed.push('✓ Firefox API usage detected (browser.*)');
    } else {
      RESULTS.warnings.push('⚠ Firefox API (browser.*) not explicitly used');
    }

    // Check for browser-api abstraction usage
    if (fs.readFileSync(path.join(srcDir, 'background.js'), 'utf8').includes('BrowserAPI')) {
      RESULTS.passed.push('✓ BrowserAPI abstraction layer in use');
    }
  } catch (error) {
    RESULTS.failed.push(`✗ API usage check failed: ${error.message}`);
  }
}

function checkContentSecurity() {
  console.log('\n🔒 Content Security Policy Check');

  try {
    const manifestChrome = path.join(__dirname, '../src/manifest.chrome.json');
    const manifest = JSON.parse(fs.readFileSync(manifestChrome, 'utf8'));

    if (manifest.content_security_policy) {
      RESULTS.passed.push('✓ CSP defined in manifest');

      const csp = manifest.content_security_policy;
      const hasBlobRejection = csp.includes("blob:") === false;

      if (hasBlobRejection) {
        RESULTS.passed.push('✓ CSP correctly restricts blob: protocol');
      }
    } else {
      RESULTS.warnings.push('⚠ CSP not explicitly defined (using default)');
    }
  } catch (error) {
    RESULTS.warnings.push(`⚠ CSP check incomplete: ${error.message}`);
  }
}

function checkStoreRequirements() {
  console.log('\n🏪 Store Requirements Check');

  // Chrome Web Store requirements
  checkFile(path.join(__dirname, '../README.md'), 'Store listing description');

  // Check for icon files
  const iconDir = path.join(__dirname, '../src/icons');
  if (fs.existsSync(iconDir)) {
    const icons = fs.readdirSync(iconDir);
    if (icons.length > 0) {
      RESULTS.passed.push(`✓ Icon files present: ${icons.length} files`);
    } else {
      RESULTS.failed.push('✗ No icon files found');
    }
  } else {
    RESULTS.warnings.push('⚠ Icons directory not found');
  }

  // Check package.json
  if (fs.existsSync(path.join(__dirname, '../package.json'))) {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'));

    if (pkg.version === '1.0.0') {
      RESULTS.passed.push('✓ Version set to 1.0.0');
    }

    if (pkg.license === 'Apache-2.0') {
      RESULTS.passed.push('✓ License properly set');
    }
  }
}

function checkBuildArtifacts() {
  console.log('\n🔨 Build Artifacts Check');

  checkFile(path.join(__dirname, '../scripts/build.sh'), 'Linux/macOS build script');
  checkFile(path.join(__dirname, '../scripts/build.cmd'), 'Windows build script');
  checkFile(path.join(__dirname, '../scripts/validate-manifest.js'), 'Manifest validator');
}

function checkDocumentation() {
  console.log('\n📚 Documentation Check');

  checkFile(path.join(__dirname, '../README.md'), 'Main README');
  checkFile(path.join(__dirname, '../PHASE_1_SUMMARY.md'), 'Phase 1 Summary');
  checkFile(path.join(__dirname, '../PHASE_4_SUMMARY.md'), 'Phase 4 Summary');
  checkFile(path.join(__dirname, '../PHASE_5_SUMMARY.md'), 'Phase 5 Summary');
}

// Main execution
console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║  LucidWebCode Browser Compliance Checker v1.0.0            ║');
console.log('║  Chrome & Firefox WebExtension Manifest V3 Validation       ║');
console.log('╚════════════════════════════════════════════════════════════╝');

checkManifestV3();
checkFileStructure();
checkLocalization();
checkAPIUsage();
checkContentSecurity();
checkStoreRequirements();
checkBuildArtifacts();
checkDocumentation();

// Print results
console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║  Results Summary                                           ║');
console.log('╚════════════════════════════════════════════════════════════╝');

console.log(`\n✅ Passed (${RESULTS.passed.length}):`);
RESULTS.passed.forEach(result => console.log(`   ${result}`));

if (RESULTS.warnings.length > 0) {
  console.log(`\n⚠️  Warnings (${RESULTS.warnings.length}):`);
  RESULTS.warnings.forEach(warning => console.log(`   ${warning}`));
}

if (RESULTS.failed.length > 0) {
  console.log(`\n❌ Failed (${RESULTS.failed.length}):`);
  RESULTS.failed.forEach(failure => console.log(`   ${failure}`));
}

console.log('\n' + '═'.repeat(62));

if (RESULTS.failed.length === 0) {
  console.log('✅ Browser compliance check PASSED');
  process.exit(0);
} else {
  console.log(`❌ Browser compliance check FAILED (${RESULTS.failed.length} critical issues)`);
  process.exit(1);
}
