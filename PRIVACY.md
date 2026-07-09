# Privacy Policy — LucidWebCode

**Last Updated:** July 9, 2026
**Version:** 1.0.0

---

## Overview

LucidWebCode is a browser extension that performs static security analysis on web pages. We are committed to your privacy and transparency. **All analysis happens locally on your computer — we do NOT collect, store, or transmit any personal data to external servers.**

---

## What We Collect

### ✅ What We DO NOT Collect

We do **NOT** collect or transmit:
- ❌ Personal information (name, email, location, phone, IP address)
- ❌ Browsing history or which websites you visit
- ❌ Analysis results or threat data
- ❌ Usage analytics or telemetry
- ❌ Tracking pixels or cookies
- ❌ Any data to third-party services

### ✅ What Stays Local

**Everything is stored locally in your browser:**
- Your settings (protection level, language, exclusions)
- Analysis history and activity logs (stored in `chrome.storage.sync`)
- Per-site configurations and trust ratings
- Threat findings and risk scores

**Important:** `chrome.storage.sync` is encrypted by the browser itself. If you're logged into your Google account (Chrome) or Mozilla account (Firefox), these settings will sync **across your own devices only** — they will NOT be shared with us or anyone else.

---

## Permissions Justification

This extension requires several permissions to function. Here's what each one is used for:

| Permission | Why We Need It | What We Do NOT Do |
|---|---|---|
| `storage` | Save your settings locally | We do NOT sync to external servers |
| `tabs` | Read the current page URL | We do NOT transmit URLs anywhere |
| `scripting` | Inject analysis code into pages | We do NOT execute or capture user data |
| `declarativeNetRequest` | Block requests to known malicious domains | We do NOT track or profile your browsing |
| `host_permissions: <all_urls>` | Analyze pages on any domain | We do NOT store or report which sites you visit |

---

## How Analysis Works

1. **Your browser loads a webpage**
2. **LucidWebCode analyzes the HTML locally** — no data is sent anywhere
3. **A risk score (0-100) is calculated** — based on patterns we detect
4. **Results are shown in the popup** — and optionally saved to your local history
5. **That's it.** No external calls, no cloud analysis, no tracking.

---

## Data Retention

- **Activity logs:** Stored locally for 30 days by default (configurable in Settings)
- **Settings & configurations:** Stored indefinitely until you delete them
- **Threat history:** Stored locally, never deleted automatically

**You can delete all data at any time:**
- Go to **Settings → Data Management → "Clear All Data"**
- This immediately removes all stored analysis, logs, and history

---

## Third-Party Services

**We do not use any third-party services.** The extension:
- Does NOT call any external APIs
- Does NOT use Google Analytics or similar
- Does NOT integrate with cloud services
- Does NOT use CDNs for code (all code is bundled in the extension)

The only external communication is:
1. **Downloading the extension** from Chrome Web Store or Firefox Add-ons (browser-managed)
2. **Checking for updates** (browser-managed, not by our code)

---

## Security Considerations

### What This Extension DOES Protect Against

✅ XSS attacks, phishing forms, malware code patterns, cryptomining, privacy violations, missing security headers

### What This Extension DOES NOT Guarantee

⚠️ This is a **pattern-based analyzer**, not a sandbox or runtime monitor. It cannot:
- Guarantee protection against zero-day exploits
- Detect attacks that don't match our patterns
- Monitor network requests at runtime (we block known domains via DNR, but can't see new attacks)
- Stop malware that's already running

**Recommendation:** Use LucidWebCode as one layer of defense, alongside:
- Your browser's built-in security (Chrome Safe Browsing, Firefox Protection)
- Antivirus software
- Responsible browsing habits

---

## Changes to This Policy

We will notify you of material changes to this privacy policy:
1. Via an in-browser notification banner
2. Updated version number in this policy
3. Email notification (if you've provided contact info)

By continuing to use LucidWebCode after changes, you accept the updated policy.

---

## Your Rights

You have the right to:
- ✅ See all data we store about you (it's all on your device)
- ✅ Delete all your data at any time (Settings → Clear All Data)
- ✅ Uninstall the extension completely (removes all data)
- ✅ Request clarification about how your data is used

---

## Contact

**Questions about this privacy policy?**

Email: **security@lucidwebcode.dev**

We will respond within 5 business days.

---

## Policy History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | July 9, 2026 | Initial privacy policy for v1.0.0 launch |

---

## Summary

**In one sentence:** LucidWebCode analyzes your web pages locally, stores everything on your device, transmits nothing anywhere, and respects your privacy completely.

That's it. We mean it.

---

*Last updated: July 9, 2026*
