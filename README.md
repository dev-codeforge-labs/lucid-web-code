# LucidWebCode v1.0.0

**Static Security Analysis for Web Browsers**

A browser extension that performs static security analysis on web pages without executing any code. Detects XSS, crypto-mining, phishing, malware, data exfiltration, privacy violations, and insecure headers.

## 🎯 Key Features

- ✅ **Real-time Risk Scoring** - 0-100 safety score for each page
- ✅ **40+ Security Patterns** - XSS, Phishing, Crypto-Mining, and more
- ✅ **Chrome + Firefox** - Full support for both browsers
- ✅ **Privacy First** - 100% local analysis, zero data transmission
- ✅ **Configurable Protection** - 4 protection levels (Inform, Cautious, Strict, Paranoid)
- ✅ **Per-Site Settings** - Different rules for different domains
- ✅ **Activity Logging** - See exactly what the extension is analyzing

## 🚀 Development Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- bash (for build scripts)

### Installation

```bash
# Clone repository
git clone https://github.com/lucidwebcode/lucidwebcode.git
cd lucidwebcode

# Install dependencies
npm install
```

### Development

```bash
# Validate manifests
npm run validate:manifests

# Run tests
npm run test

# Build extension
npm run build

# Build for Windows
npm run build:windows

# Lint code
npm run lint
npm run lint:fix
```

## 📁 Project Structure

```
src/
├── manifest.chrome.json       # Chrome manifest
├── manifest.firefox.json      # Firefox manifest
├── popup.html/css/js         # Popup UI
├── content-script.js         # Page analysis injector
├── background.js             # Service Worker
├── analyzer.js               # Analysis engine
├── analyzer-worker.js        # Web Worker
├── patterns.js              # Security patterns (40 core)
├── utils/
│   ├── browser-api.js       # Browser API abstraction
│   ├── storage.js           # Data persistence
│   ├── logger.js            # Activity logging
│   └── constants.js         # Shared constants
├── _locales/en/messages.json # i18n strings
└── icons/                    # Icon assets
```

## 🔍 Security Patterns (Phase 1)

**Core 40 patterns** across 7 categories:

- **XSS (8)**: eval, Function(), innerHTML, document.write, etc
- **Crypto-Mining (3)**: CoinHive, Monero, Web Workers
- **Phishing (4)**: External forms, fake passwords, email harvesting
- **Data Exfiltration (4)**: Suspicious fetches, tracking, clipboard access
- **Malware (5)**: Obfuscation, Base64, hex encoding, timers
- **Privacy (4)**: Camera, microphone, geolocation, clipboard
- **Headers (2)**: Missing CSP, HSTS

## 🛠️ Build Output

After running `npm run build`:

```
dist/
├── chrome/                    # Chrome unpacked extension
│   ├── manifest.json
│   ├── popup.html/css/js
│   ├── *.js scripts
│   └── icons/
├── firefox/                   # Firefox unpacked extension
│   └── (same structure)
├── lucidwebcode-chrome-1.0.0.zip
└── lucidwebcode-firefox-1.0.0.zip
```

## 🔐 Privacy & Security

- ✅ All analysis happens on your computer
- ✅ Zero external data transmission
- ✅ No tracking, no cookies, no profiling
- ✅ Code is open source and auditable
- ✅ Respects all browser permissions

## 📦 Installation from Source

### Chrome

1. Run `npm run build`
2. Go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select `dist/chrome/` folder

### Firefox

1. Run `npm run build`
2. Go to `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on"
4. Select `dist/firefox/manifest.json`

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run with coverage
npm run test:unit

# Watch mode
npm run test:watch
```

## 📚 Documentation

- [USAGE.md](./USAGE.md) - User guide
- [PRIVACY.md](./PRIVACY.md) - Privacy policy
- [PHASE_PLAN.md](./PHASE_PLAN.md) - Development phases

## 🐛 Reporting Issues

Found a bug? Please [open an issue](https://github.com/lucidwebcode/lucidwebcode/issues)

## 🔒 Security Issues

Found a security vulnerability? Please email `security@lucidwebcode.dev` (do not open a public issue)

## 📜 License

Apache License 2.0 - See [LICENSE](./LICENSE) file

## 🎓 Version Info

- **Current Version**: 1.0.0
- **Phase**: 1 (Foundation - Core Analysis)
- **Status**: Development
- **Browser Support**: Chrome 88+, Firefox 109+

## 🗺️ Roadmap

- **v1.0.0** - Core static analysis (current)
- **v1.1.0** - Advanced logs and dashboards
- **v2.0.0** - Cloud analysis, real-time threats, API

---

Made with ❤️ for web security
