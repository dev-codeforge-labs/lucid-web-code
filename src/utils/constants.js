// Constants used throughout the extension

const RISK_LEVELS = {
  SAFE: { min: 0, max: 20, label: 'safe', color: '#4ade80' },
  LOW: { min: 21, max: 40, label: 'low', color: '#facc15' },
  MEDIUM: { min: 41, max: 60, label: 'medium', color: '#fb923c' },
  HIGH: { min: 61, max: 80, label: 'high', color: '#f87171' },
  CRITICAL: { min: 81, max: 100, label: 'critical', color: '#dc2626' },
};

const SEVERITY_LEVELS = {
  CRITICAL: 30,
  HIGH: 15,
  MEDIUM: 5,
  LOW: 1,
};

const CONFIDENCE_THRESHOLDS = {
  CERTAIN: 100,
  VERY_LIKELY: 95,
  LIKELY: 80,
  PROBABLE: 70,
  POSSIBLE: 60,
};

const PROTECTION_MODES = {
  INFORM_ONLY: 'inform_only',
  CAUTIOUS: 'cautious',
  STRICT: 'strict',
  PARANOID: 'paranoid',
};

const DEFAULT_SETTINGS = {
  protectionLevel: PROTECTION_MODES.CAUTIOUS,
  warnThreshold: 30,
  blockThreshold: 70,
  exclusions: {
    images: true,
    css: true,
    fonts: true,
    videos: true,
    externalIframes: true,
    cdnLibraries: true,
    minifiedCode: false,
  },
  darkMode: true,
  language: 'en',
  storageRetention: 30, // days
};

const LOG_LEVELS = {
  INIT: 'INIT',
  INFO: 'INFO',
  FINDING: 'FINDING',
  WARN: 'WARN',
  ERROR: 'ERROR',
};

const LOG_CATEGORIES = {
  HTML: 'HTML',
  SCRIPTS: 'SCRIPTS',
  PATTERN: 'PATTERN',
  SCORE: 'SCORE',
  BLOCK: 'BLOCK',
  CLEAN: 'CLEAN',
};

const STORAGE_KEYS = {
  SETTINGS: 'lucid_settings',
  ANALYSIS_HISTORY: 'lucid_analysis_history',
  TRUST_RATINGS: 'lucid_trust_ratings',
  STATISTICS: 'lucid_statistics',
  LOGS: 'lucid_logs',
};

const PATTERN_CATEGORIES = {
  XSS: 'xss',
  CRYPTO_MINING: 'crypto_mining',
  PHISHING: 'phishing',
  DATA_EXFILTRATION: 'data_exfiltration',
  MALWARE: 'malware',
  PRIVACY: 'privacy',
  HEADERS: 'headers',
};

const CWE_REFERENCES = {
  CODE_EXECUTION: 'CWE-95: Improper Neutralization of Directives in Dynamically Evaluated Code',
  INJECTION: 'CWE-79: Improper Neutralization of Input During Web Page Generation',
  REDIRECT: 'CWE-601: URL Redirection to Untrusted Site',
  OPEN_REDIRECT: 'CWE-601: Open Redirect',
  SENSITIVE_DATA: 'CWE-434: Unrestricted Upload of Dangerous File Types',
};

const OWASP_REFERENCES = {
  INJECTION: 'A03:2021 – Injection',
  BROKEN_AUTH: 'A01:2021 – Broken Authentication',
  SENSITIVE_DATA: 'A02:2021 – Cryptographic Failures',
  BROKEN_ACCESS: 'A01:2021 – Broken Access Control',
  SECURITY_MISC: 'A06:2021 – Vulnerable and Outdated Components',
};

const MAX_FINDINGS_DISPLAY = 20;
const MAX_LOG_ENTRIES = 100;
const ANALYSIS_TIMEOUT = 5000; // ms
const MAX_CONTENT_SIZE = 10 * 1024 * 1024; // 10MB

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    RISK_LEVELS,
    SEVERITY_LEVELS,
    CONFIDENCE_THRESHOLDS,
    PROTECTION_MODES,
    DEFAULT_SETTINGS,
    LOG_LEVELS,
    LOG_CATEGORIES,
    STORAGE_KEYS,
    PATTERN_CATEGORIES,
    CWE_REFERENCES,
    OWASP_REFERENCES,
    MAX_FINDINGS_DISPLAY,
    MAX_LOG_ENTRIES,
    ANALYSIS_TIMEOUT,
    MAX_CONTENT_SIZE,
  };
}
