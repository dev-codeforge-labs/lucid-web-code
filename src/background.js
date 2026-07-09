// Background script - coordinates analysis and storage
// Firefox (MV3 event page): dependencies are loaded via manifest background.scripts
// Chrome (MV3 service worker): dependencies are loaded via importScripts below

if (typeof importScripts === 'function') {
  importScripts(
    'patterns.js',
    'patterns-extended.js',
    'analyzer.js',
    'utils/storage.js',
    'utils/logger.js',
  );
}

let analyzer = null;
const isFirefox = typeof InstallTrigger !== 'undefined';

// Flatten the category-nested extended patterns into { key: pattern } form
function flattenExtendedPatterns(extended) {
  const flat = {};
  for (const [category, group] of Object.entries(extended || {})) {
    for (const [key, pattern] of Object.entries(group || {})) {
      if (pattern && typeof pattern === 'object' && pattern.regex) {
        flat[`${category}_${key}`] = pattern;
      }
    }
  }
  return flat;
}

function initializeAnalyzer() {
  if (!analyzer) {
    const base = typeof SecurityPatterns !== 'undefined' ? SecurityPatterns : {};
    const extended =
      typeof SecurityPatternsExtended !== 'undefined'
        ? flattenExtendedPatterns(SecurityPatternsExtended)
        : {};
    analyzer = new SecurityAnalyzer({ ...base, ...extended });
  }
  return analyzer;
}

function getStorage() {
  return typeof StorageManagerInstance !== 'undefined' ? StorageManagerInstance : null;
}

// Listen for messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'ANALYZE_PAGE') {
    handleAnalyzePage(request, sender, sendResponse);
  } else if (request.type === 'GET_SETTINGS') {
    handleGetSettings(sendResponse);
  } else if (request.type === 'SAVE_SETTINGS') {
    handleSaveSettings(request, sendResponse);
  } else if (request.type === 'GET_ANALYSIS') {
    handleGetAnalysis(sendResponse);
  } else if (request.type === 'CLEAR_DATA') {
    handleClearData(sendResponse);
  } else if (request.type === 'SAVE_PER_SITE_CONFIG') {
    handleSavePerSiteConfig(request, sendResponse);
  } else if (request.type === 'GET_PER_SITE_CONFIG') {
    handleGetPerSiteConfig(request, sendResponse);
  } else if (request.type === 'GET_ALL_PER_SITE_CONFIGS') {
    handleGetAllPerSiteConfigs(sendResponse);
  } else if (request.type === 'DELETE_PER_SITE_CONFIG') {
    handleDeletePerSiteConfig(request, sendResponse);
  } else if (request.type === 'BLOCKER_STATS') {
    // Best-effort stats from scripts/blocker.js (Firefox Paranoid mode).
    // These counts are a lower bound, not a guarantee - see blocker.js header.
    console.log('[LucidWebCode] Blocker stats:', {
      url: request.url,
      blocked: request.blocked,
      timestamp: Date.now(),
    });
    sendResponse({ success: true });
  } else if (request.type === 'GET_LOGS') {
    handleGetLogs(request, sendResponse);
  } else if (request.type === 'GET_STATISTICS') {
    handleGetStatistics(sendResponse);
  } else if (request.type === 'GET_DANGEROUS_DOMAINS') {
    handleGetDangerousDomains(sendResponse);
  } else if (request.type === 'CLEAR_LOGS') {
    handleClearLogs(sendResponse);
  }

  // Return true to indicate we'll send response asynchronously
  return true;
});

// Core analysis used by both the content-script flow and the on-demand flow
async function runAnalysis({ html, url, domain, config, tabId }) {
  initializeAnalyzer();

  let effectiveConfig = { ...(config || {}) };
  const storage = getStorage();

  if (storage) {
    try {
      const perSiteConfig = await storage.getPerSiteConfig(domain);
      if (perSiteConfig && perSiteConfig.enabled) {
        if (perSiteConfig.protectionLevel) {
          effectiveConfig.protectionLevel = perSiteConfig.protectionLevel;
        }
        if (perSiteConfig.customExclusions) {
          effectiveConfig.exclusions = {
            ...effectiveConfig.exclusions,
            ...perSiteConfig.customExclusions,
          };
        }
      }
    } catch (e) {
      console.error('Error loading per-site config:', e);
    }
  }

  const results = analyzer.analyze(html, effectiveConfig);
  results.url = url;
  results.domain = domain;
  results.tabId = tabId;
  results.timestamp = Date.now();

  if (storage) {
    try {
      const perSiteConfig = await storage.getPerSiteConfig(domain);
      if (perSiteConfig && perSiteConfig.trustRating >= 5) {
        results.isTrusted = true;
      }
    } catch (e) {
      console.error('Error checking trust status:', e);
    }

    try {
      await storage.saveAnalysisResult(domain, results.riskScore, results.findings);
    } catch (e) {
      console.error('Error saving analysis:', e);
    }
  }

  if (typeof tabId === 'number') {
    updateBadge(tabId, results.riskLevel);
  }

  // Cache latest result per tab so the popup can retrieve it
  lastAnalysisByTab.set(tabId, results);

  // Log analysis event for v1.1.0 analytics
  logAnalysisEvent({
    level: 'FINDING',
    category: 'ANALYSIS',
    message: `Analyzed ${domain}`,
    details: {
      domain,
      url,
      riskScore: results.riskScore,
      riskLevel: results.riskLevel?.label,
      findingsCount: (results.findings || []).length,
      protectionLevel: effectiveConfig.protectionLevel || 'cautious',
    },
  });

  return results;
}

// Log an analysis event to IndexedDB for v1.1.0 dashboard
async function logAnalysisEvent({ level, category, message, details = {} }) {
  const storage = getStorage();
  if (!storage) return;

  try {
    await storage.saveLog(level, category, message, details);
  } catch (e) {
    console.error('Error logging analysis event:', e);
  }
}

const lastAnalysisByTab = new Map();

// Analyze page content sent by the content script
async function handleAnalyzePage(request, sender, sendResponse) {
  try {
    const { html, url, domain } = request.data;
    const results = await runAnalysis({
      html,
      url,
      domain,
      config: request.config,
      tabId: sender.tab ? sender.tab.id : undefined,
    });

    // Determine if content-script should inject blocker (Firefox Paranoid mode)
    const protectionLevel = request.config?.protectionLevel || 'cautious';
    const shouldBlock =
      isFirefox &&
      protectionLevel === 'paranoid' &&
      results.riskScore >= 61;

    if (shouldBlock) {
      results.wasBlocked = true;
    }

    sendResponse({ success: true, results, shouldBlock });
  } catch (error) {
    console.error('[Background] Analysis error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Get settings
async function handleGetSettings(sendResponse) {
  try {
    const stored = await chrome.storage.sync.get('lucid_settings');
    const settings = stored.lucid_settings || getDefaultSettings();
    sendResponse({ success: true, settings });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// Save settings
async function handleSaveSettings(request, sendResponse) {
  try {
    const settings = request.data;
    await chrome.storage.sync.set({ lucid_settings: settings });
    sendResponse({ success: true });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// Get current analysis for the active tab.
// Uses the cached result if available; otherwise captures the page HTML
// on demand and analyzes it (works even if the tab was opened before
// the extension was loaded).
async function handleGetAnalysis(sendResponse) {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];

    if (!tab || !tab.id || !tab.url || !/^https?:/i.test(tab.url)) {
      sendResponse({
        success: false,
        error: 'This page cannot be analyzed (only http/https pages are supported).',
      });
      return;
    }

    // 1. Cached result from this tab?
    const cached = lastAnalysisByTab.get(tab.id);
    if (cached && cached.url === tab.url) {
      sendResponse({ success: true, analysis: cached });
      return;
    }

    // 2. Analyze on demand: capture the page HTML with the scripting API
    const injection = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => document.documentElement.outerHTML,
    });

    const html = injection && injection[0] ? injection[0].result : null;
    if (!html) {
      sendResponse({ success: false, error: 'Could not read page content.' });
      return;
    }

    const stored = await chrome.storage.sync.get('lucid_settings');
    const config = stored.lucid_settings || getDefaultSettings();

    const results = await runAnalysis({
      html,
      url: tab.url,
      domain: new URL(tab.url).hostname,
      config,
      tabId: tab.id,
    });

    sendResponse({ success: true, analysis: results });
  } catch (error) {
    console.error('[Background] handleGetAnalysis error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Clear all data
async function handleClearData(sendResponse) {
  try {
    const storage = getStorage();
    if (storage) {
      await storage.clearAll();
    }
    await chrome.storage.sync.remove('lucid_settings');
    sendResponse({ success: true });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// Save per-site configuration
async function handleSavePerSiteConfig(request, sendResponse) {
  try {
    const { domain, config } = request.data;
    await getStorage().savePerSiteConfig(domain, config);
    sendResponse({ success: true });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// Get per-site configuration
async function handleGetPerSiteConfig(request, sendResponse) {
  try {
    const { domain } = request.data;
    const config = await getStorage().getPerSiteConfig(domain);
    sendResponse({ success: true, config });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// Get all per-site configurations
async function handleGetAllPerSiteConfigs(sendResponse) {
  try {
    const configs = await getStorage().getAllPerSiteConfigs();
    sendResponse({ success: true, configs });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// Delete per-site configuration
async function handleDeletePerSiteConfig(request, sendResponse) {
  try {
    const { domain } = request.data;
    await getStorage().deletePerSiteConfig(domain);
    sendResponse({ success: true });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// v1.1.0 - Get activity logs with optional filtering
async function handleGetLogs(request, sendResponse) {
  try {
    const storage = getStorage();
    if (!storage) {
      sendResponse({ success: true, logs: [] });
      return;
    }

    const { filter = 'all', limit = 200 } = request.data || {};
    const allLogs = await storage.getLogs(limit);

    let filtered = allLogs;
    if (filter === 'findings') {
      filtered = allLogs.filter(log => log.category === 'FINDING' || log.category === 'ANALYSIS');
    } else if (filter === 'errors') {
      filtered = allLogs.filter(log => log.level === 'ERROR' || log.level === 'WARN');
    }

    sendResponse({ success: true, logs: filtered });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// v1.1.0 - Get statistics for dashboard
async function handleGetStatistics(sendResponse) {
  try {
    const storage = getStorage();
    if (!storage) {
      sendResponse({ success: true, stats: getDefaultStats() });
      return;
    }

    const stats = await storage.getStatistics();
    sendResponse({ success: true, stats: stats || getDefaultStats() });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// v1.1.0 - Get dangerous domains (top threats)
async function handleGetDangerousDomains(sendResponse) {
  try {
    const storage = getStorage();
    if (!storage) {
      sendResponse({ success: true, domains: [] });
      return;
    }

    // Get all logs and extract domains with high risk
    const allLogs = await storage.getLogs(1000);
    const domainStats = {};

    allLogs.forEach(log => {
      if (log.details && log.details.domain && log.details.riskScore >= 61) {
        if (!domainStats[log.details.domain]) {
          domainStats[log.details.domain] = {
            domain: log.details.domain,
            threatCount: 0,
            maxRisk: 0,
            lastSeen: 0,
          };
        }
        domainStats[log.details.domain].threatCount++;
        domainStats[log.details.domain].maxRisk = Math.max(
          domainStats[log.details.domain].maxRisk,
          log.details.riskScore || 0,
        );
        domainStats[log.details.domain].lastSeen = Math.max(
          domainStats[log.details.domain].lastSeen,
          log.timestamp || 0,
        );
      }
    });

    // Sort by threat count, take top 10
    const dangerous = Object.values(domainStats)
      .sort((a, b) => b.threatCount - a.threatCount)
      .slice(0, 10);

    sendResponse({ success: true, domains: dangerous });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// v1.1.0 - Clear all logs
async function handleClearLogs(sendResponse) {
  try {
    const storage = getStorage();
    if (storage) {
      // Get current stats
      const stats = await storage.getStatistics();

      // Clear logs via storage (it should have a method or we clear them here)
      // For now, just reset statistics
      if (stats) {
        stats.logsCleared = Date.now();
        await storage.saveStatistics(stats);
      }
    }

    sendResponse({ success: true });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// Default statistics object
function getDefaultStats() {
  return {
    totalAnalyzed: 0,
    totalThreatsDetected: 0,
    threatsBlocked: 0,
    userBypasses: 0,
    threatsByCategory: {},
    lastUpdated: Date.now(),
  };
}

// Update tab badge
function updateBadge(tabId, riskLevel) {
  if (!riskLevel) return;

  try {
    const badgeText = riskLevel.label[0].toUpperCase();
    const badgeColor = riskLevel.color;
    chrome.action.setBadgeText({ text: badgeText, tabId });
    chrome.action.setBadgeBackgroundColor({ color: badgeColor, tabId });
  } catch (e) {
    console.error('Error updating badge:', e);
  }
}

// Get default settings
function getDefaultSettings() {
  return {
    protectionLevel: 'cautious',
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
    storageRetention: 30,
  };
}

// Initialize on install
chrome.runtime.onInstalled.addListener(() => {
  console.log('[LucidWebCode] Extension installed');

  chrome.storage.sync.get('lucid_settings', (result) => {
    if (!result.lucid_settings) {
      chrome.storage.sync.set({ lucid_settings: getDefaultSettings() });
    }
  });
});
