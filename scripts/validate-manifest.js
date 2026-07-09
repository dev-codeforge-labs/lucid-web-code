#!/usr/bin/env node

// Manifest validation script

const fs = require('fs');
const path = require('path');

function validateManifest(filePath) {
  console.log(`\nValidating: ${filePath}`);

  if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: ${filePath}`);
    process.exit(1);
  }

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const manifest = JSON.parse(content);

    // Check required fields
    const required = ['manifest_version', 'name', 'version', 'description'];
    for (const field of required) {
      if (!manifest[field]) {
        console.error(`❌ Missing required field: ${field}`);
        process.exit(1);
      }
    }

    // Check manifest version
    if (manifest.manifest_version !== 3) {
      console.error(`❌ Invalid manifest version: ${manifest.manifest_version}. Must be 3.`);
      process.exit(1);
    }

    // Check permissions
    if (!manifest.permissions || manifest.permissions.length === 0) {
      console.warn(`⚠️  No permissions specified`);
    }

    // Check background script
    if (!manifest.background) {
      console.error(`❌ Missing background service worker`);
      process.exit(1);
    }

    // Check action
    if (!manifest.action) {
      console.warn(`⚠️  No action specified`);
    }

    // Check icons
    if (!manifest.icons) {
      console.warn(`⚠️  No icons specified`);
    }

    console.log(`✅ Manifest is valid!`);
    console.log(`   Name: ${manifest.name} v${manifest.version}`);
    console.log(`   Permissions: ${manifest.permissions?.join(', ') || 'None'}`);
    return true;
  } catch (error) {
    console.error(`❌ JSON parsing error: ${error.message}`);
    process.exit(1);
  }
}

// Validate all provided files
const args = process.argv.slice(2);

if (args.length === 0) {
  // Validate default manifests
  validateManifest(path.join(__dirname, '../dist/chrome/manifest.json'));
  validateManifest(path.join(__dirname, '../dist/firefox/manifest.json'));
} else {
  // Validate provided files
  args.forEach(validateManifest);
}

console.log('\n✅ All manifests validated successfully!\n');
