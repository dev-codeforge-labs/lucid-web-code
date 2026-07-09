// Popup UI Logic - Phase 2 Complete Implementation

class PopupUI {
  constructor() {
    this.currentAnalysis = null;
    this.currentSettings = null;
    this.currentFindingIndex = 0;
    this.isAnalyzing = false;
    this.messages = {};
    this.initializeEventListeners();
    this.applyTheme();
    this.loadData();
  }

  // Translation helper. Looks up `key` in the currently loaded locale
  // messages, falling back to `fallback` (English default) if missing.
  // Supports simple {varName} interpolation via `vars`.
  t(key, fallback, vars) {
    let text = this.messages[key]?.message || fallback;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), value);
      }
    }
    return text;
  }

  initializeEventListeners() {
    // Navigation - Main view actions
    document.getElementById('viewDetailsBtn')?.addEventListener('click', () =>
      this.showDetailsView(),
    );
    document.getElementById('trustSiteBtn')?.addEventListener('click', () =>
      this.trustCurrentSite(),
    );
    document.getElementById('retryBtn')?.addEventListener('click', () =>
      this.retryAnalysis(),
    );

    // Navigation - Header buttons
    document.getElementById('perSiteBtn')?.addEventListener('click', () =>
      this.showPerSiteView(),
    );
    document.getElementById('settingsBtn')?.addEventListener('click', () =>
      this.showView('settingsView'),
    );
    document.getElementById('helpBtn')?.addEventListener('click', () =>
      this.showView('helpView'),
    );
    document.getElementById('backBtn')?.addEventListener('click', () =>
      this.showView('mainView'),
    );
    document.getElementById('backFromDetailsBtn')?.addEventListener('click', () =>
      this.showView('mainView'),
    );

    document.getElementById('viewBlockerLogsBtn')?.addEventListener('click', () =>
      this.showBlockerLogsView(),
    );

    document.getElementById('backFromBlockerLogsBtn')?.addEventListener('click', () =>
      this.showView('mainView'),
    );

    // v1.1.0 - Logs and Dashboard
    document.getElementById('logsBtn')?.addEventListener('click', () =>
      this.showLogsView(),
    );

    document.getElementById('dashboardBtn')?.addEventListener('click', () =>
      this.showDashboardView(),
    );

    document.getElementById('backFromLogsBtn')?.addEventListener('click', () =>
      this.showView('mainView'),
    );

    document.getElementById('backFromDashboardBtn')?.addEventListener('click', () =>
      this.showView('mainView'),
    );

    // Log filters
    document.getElementById('filterAllBtn')?.addEventListener('click', () =>
      this.displayLogs('all'),
    );
    document.getElementById('filterFindingsBtn')?.addEventListener('click', () =>
      this.displayLogs('findings'),
    );
    document.getElementById('filterErrorsBtn')?.addEventListener('click', () =>
      this.displayLogs('errors'),
    );

    // Quick actions
    document.getElementById('quickExportBtn')?.addEventListener('click', () =>
      this.quickExportAll(),
    );
    document.getElementById('quickBackupBtn')?.addEventListener('click', () =>
      this.quickBackupSettings(),
    );
    document.getElementById('quickImportBtn')?.addEventListener('click', () => {
      document.getElementById('importFileInput').click();
    });
    document.getElementById('importFileInput')?.addEventListener('change', (e) =>
      this.quickImportSettings(e),
    );
    document.getElementById('quickResetBtn')?.addEventListener('click', () =>
      this.quickResetDefaults(),
    );

    // Presets
    document.getElementById('presetLightBtn')?.addEventListener('click', () =>
      this.applyPreset('inform_only'),
    );
    document.getElementById('presetBalancedBtn')?.addEventListener('click', () =>
      this.applyPreset('cautious'),
    );
    document.getElementById('presetSecurityBtn')?.addEventListener('click', () =>
      this.applyPreset('strict'),
    );
    document.getElementById('presetParanoidBtn')?.addEventListener('click', () =>
      this.applyPreset('paranoid'),
    );

    // Export logs
    document.getElementById('exportLogsBtn')?.addEventListener('click', () =>
      this.exportLogs(),
    );

    // Dark mode toggle
    document.getElementById('darkModeToggle')?.addEventListener('click', () =>
      this.toggleDarkMode(),
    );

    // Settings controls
    document.getElementById('darkModeCheckbox')?.addEventListener('change', (e) => {
      this.updateTheme(!e.target.checked);
    });

    document.getElementById('saveSettingsBtn')?.addEventListener('click', () =>
      this.saveAllSettings(),
    );

    // Language selection - apply and persist immediately
    document.getElementById('languageSelect')?.addEventListener('change', (e) => {
      const lang = e.target.value;
      this.applyLanguage(lang);
      this.saveSetting('language', lang);
    });

    document.getElementById('resetSettingsBtn')?.addEventListener('click', () =>
      this.resetSettings(),
    );

    document.getElementById('clearDataBtn')?.addEventListener('click', () =>
      this.clearAllData(),
    );

    document.getElementById('exportBtn')?.addEventListener('click', () =>
      this.exportFindings(),
    );

    // Protection level changes
    document.querySelectorAll('input[name="protectionLevel"]').forEach((input) => {
      input.addEventListener('change', () => {
        // Just track the change, save on explicit save button click
      });
    });

    // Per-site config controls
    document.getElementById('savePerSiteBtn')?.addEventListener('click', () =>
      this.savePerSiteConfig(),
    );
    document.getElementById('removePerSiteBtn')?.addEventListener('click', () =>
      this.removePerSiteConfig(),
    );

    // Per-site protection level
    document.querySelectorAll('input[name="perSiteProtectionLevel"]').forEach((input) => {
      input.addEventListener('change', () => {
        // Just track the change, save on explicit save button click
      });
    });

    // Per-site exclusions
    document.querySelectorAll('input[name="perSiteExclusion"]').forEach((input) => {
      input.addEventListener('change', () => {
        // Just track the change, save on explicit save button click
      });
    });

    // Trust stars
    document.querySelectorAll('.trust-star').forEach((button) => {
      button.addEventListener('click', (e) => {
        const rating = parseInt(e.target.dataset.rating, 10);
        this.setTrustRating(rating);
      });
    });
  }

  async loadData() {
    // Load settings first
    await this.loadSettings();
    this.applyTheme();
    this.applyLanguage(this.currentSettings?.language || 'en');

    // Then load analysis
    await this.loadAnalysis();
  }

  // Load the messages.json for the given language and apply it to
  // every element carrying a data-i18n / data-i18n-title attribute.
  // Missing keys keep their original (English) text. The loaded
  // messages are also cached in this.messages for JS-generated content
  // (verdicts, notifications, dashboard, logs, etc).
  async applyLanguage(lang) {
    try {
      const url = chrome.runtime.getURL(`_locales/${lang}/messages.json`);
      const response = await fetch(url);
      if (!response.ok) return;
      this.messages = await response.json();

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        const entry = this.messages[key];
        if (entry && entry.message) {
          el.textContent = entry.message;
        }
      });

      document.querySelectorAll('[data-i18n-title]').forEach((el) => {
        const key = el.dataset.i18nTitle;
        const entry = this.messages[key];
        if (entry && entry.message) {
          el.title = entry.message;
        }
      });

      // Re-render any dynamically generated text that is currently visible
      if (this.currentAnalysis) {
        this.displayAnalysis();
      }
    } catch (error) {
      console.error('Error applying language:', error);
    }
  }

  async loadAnalysis() {
    try {
      const response = await this.sendMessage({ type: 'GET_ANALYSIS' });

      if (response.success && response.analysis) {
        this.currentAnalysis = response.analysis;

        // Load blocker stats from sessionStorage if available
        try {
          const blockerStatsStr = sessionStorage.getItem('lucid_blocker_stats');
          if (blockerStatsStr) {
            this.currentAnalysis.blockerStats = JSON.parse(blockerStatsStr);
          }
        } catch (e) {
          console.log('Could not load blocker stats:', e);
        }

        this.displayAnalysis();
        this.showState('analysisState');
      } else if (!response.success) {
        this.showErrorState(this.t('unableToAnalyzeRetry', 'Unable to analyze this page. Try refreshing.'));
      } else {
        this.showErrorState(this.t('noAnalysisDataAvailable', 'No analysis data available.'));
      }
    } catch (error) {
      console.error('Error loading analysis:', error);
      this.showErrorState(this.t('errorLoadingAnalysis', 'Error loading analysis.'));
    }
  }

  async loadSettings() {
    try {
      const response = await this.sendMessage({ type: 'GET_SETTINGS' });

      if (response.success && response.settings) {
        this.currentSettings = response.settings;
        this.displaySettings();
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  displayAnalysis() {
    if (!this.currentAnalysis) return;

    const analysis = this.currentAnalysis;
    const riskScore = analysis.riskScore || 0;
    const riskLevel = analysis.riskLevel || { label: 'safe', color: '#4ade80' };

    // Show blocker indicator if active (Firefox Paranoid mode)
    const blockerBanner = document.getElementById('blockerBanner');
    const viewBlockerLogsBtn = document.getElementById('viewBlockerLogsBtn');
    if (analysis.wasBlocked && analysis.blockerStats) {
      blockerBanner.style.display = 'block';
      // Show button to view detailed logs
      const totalBlocked = Object.values(analysis.blockerStats).reduce((a, b) => a + b, 0);
      if (totalBlocked > 0) {
        viewBlockerLogsBtn.style.display = 'block';
        viewBlockerLogsBtn.textContent = `🚫 ${this.t('viewBlockedOperations', 'View Blocked Operations')} (${totalBlocked})`;
      }
    } else {
      blockerBanner.style.display = 'none';
      viewBlockerLogsBtn.style.display = 'none';
    }

    // Update risk score display
    document.getElementById('riskScore').textContent = riskScore;

    // Update risk bar
    const riskBar = document.getElementById('riskBar');
    riskBar.style.width = riskScore + '%';
    riskBar.className = `risk-bar-fill ${riskLevel.label}`;

    // Update risk level badge
    const riskLevelEl = document.getElementById('riskLevel');
    riskLevelEl.textContent = riskLevel.label.toUpperCase();

    // Update verdict text
    const verdictEl = document.getElementById('verdict');
    const verdictKeys = {
      safe: ['verdictSafe', 'This page appears safe to browse'],
      low: ['verdictLow', 'Minor security concerns detected'],
      medium: ['verdictMedium', 'Several security issues found'],
      high: ['verdictHigh', 'Significant threats detected'],
      critical: ['verdictCritical', 'Critical security threats found'],
    };
    const [verdictKey, verdictFallback] = verdictKeys[riskLevel.label] || [
      'verdictDefault',
      'Analysis complete',
    ];
    verdictEl.textContent = this.t(verdictKey, verdictFallback);

    // Count findings by severity
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    (analysis.findings || []).forEach((finding) => {
      const severity = finding.severity?.toLowerCase() || 'low';
      if (counts.hasOwnProperty(severity)) {
        counts[severity]++;
      }
    });

    document.getElementById('criticalCount').textContent = counts.critical;
    document.getElementById('highCount').textContent = counts.high;
    document.getElementById('mediumCount').textContent = counts.medium;
    document.getElementById('lowCount').textContent = counts.low;

    // Display findings list
    this.displayFindingsList(analysis.findings || []);

    // Display page info
    if (analysis.url) {
      try {
        const url = new URL(analysis.url);
        document.getElementById('pageUrl').querySelector('.info-value').textContent =
          url.hostname;
      } catch (e) {
        document.getElementById('pageUrl').querySelector('.info-value').textContent =
          analysis.url;
      }
    }

    if (analysis.analysis?.htmlSize) {
      const sizeKB = Math.round(analysis.analysis.htmlSize / 1024);
      document.getElementById('pageSize').querySelector('.info-value').textContent =
        `${sizeKB} KB`;
    }
  }

  displayFindingsList(findings) {
    const findingsList = document.getElementById('findingsList');

    if (!findings || findings.length === 0) {
      findingsList.innerHTML = `<p class="placeholder">${this.t('noFindings', 'No security findings detected')}</p>`;
      return;
    }

    // Show top 5 findings
    const topFindings = findings.slice(0, 5);
    findingsList.innerHTML = topFindings
      .map((finding, index) => this.createFindingItemHTML(finding, index))
      .join('');

    // Add event listeners to finding items
    findingsList.querySelectorAll('.finding-item').forEach((item, index) => {
      item.addEventListener('click', () => this.showFindingDetails(index));
    });
  }

  createFindingItemHTML(finding, index) {
    const severity = finding.severity?.toLowerCase() || 'low';
    return `
      <div class="finding-item ${severity}" data-index="${index}">
        <div class="finding-title">${this.escapeHTML(finding.title || this.t('unknownFinding', 'Unknown'))}</div>
        <div class="finding-severity">
          ${finding.severity} • ${finding.confidence}% ${this.t('confidenceLabel', 'confidence').toLowerCase()}
        </div>
      </div>
    `;
  }

  showDetailsView() {
    if (!this.currentAnalysis || !this.currentAnalysis.findings) return;
    this.displayAllFindings();
    this.showView('detailsView');
  }

  displayAllFindings() {
    const detailsContent = document.getElementById('detailsContent');

    if (!this.currentAnalysis.findings || this.currentAnalysis.findings.length === 0) {
      detailsContent.innerHTML = `<p class="placeholder">${this.t('noFindingsToDisplay', 'No findings to display')}</p>`;
      return;
    }

    const findings = this.currentAnalysis.findings;
    detailsContent.innerHTML = findings
      .map((finding, index) => this.createFindingDetailHTML(finding, index))
      .join('');
  }

  createFindingDetailHTML(finding, index) {
    const na = this.t('notAvailable', 'N/A');
    return `
      <div class="detail-section" style="border-bottom: 1px solid var(--color-border); padding-bottom: var(--spacing-lg);">
        <div class="detail-label">${this.t('findingLabel', 'Finding')} ${index + 1}</div>
        <div class="detail-value" style="font-size: 14px; font-weight: 600;">${this.escapeHTML(
          finding.title || this.t('unknownFinding', 'Unknown'),
        )}</div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-md); margin-top: var(--spacing-md);">
          <div>
            <div class="detail-label">${this.t('severityLabel', 'Severity')}</div>
            <div class="detail-value">${finding.severity}</div>
          </div>
          <div>
            <div class="detail-label">${this.t('confidenceLabel', 'Confidence')}</div>
            <div class="detail-value">${finding.confidence}%</div>
          </div>
        </div>

        <div style="margin-top: var(--spacing-md);">
          <div class="detail-label">${this.t('descriptionLabel', 'Description')}</div>
          <div class="detail-value">${this.escapeHTML(finding.description || na)}</div>
        </div>

        <div style="margin-top: var(--spacing-md);">
          <div class="detail-label">${this.t('recommendationLabel', 'Recommendation')}</div>
          <div class="detail-value">${this.escapeHTML(finding.recommendation || na)}</div>
        </div>

        ${
          finding.matchedText
            ? `
          <div style="margin-top: var(--spacing-md);">
            <div class="detail-label">${this.t('matchedCodeLabel', 'Matched Code')}</div>
            <div class="code-snippet">${this.escapeHTML(finding.matchedText)}</div>
          </div>
        `
            : ''
        }

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-md); margin-top: var(--spacing-md);">
          <div>
            <div class="detail-label">${this.t('cweLabel', 'CWE')}</div>
            <div class="detail-value" style="font-size: 11px;">${this.escapeHTML(finding.cwe || na)}</div>
          </div>
          <div>
            <div class="detail-label">${this.t('owaspLabel', 'OWASP')}</div>
            <div class="detail-value" style="font-size: 11px;">${this.escapeHTML(finding.owasp || na)}</div>
          </div>
        </div>
      </div>
    `;
  }

  showFindingDetails(index) {
    if (
      !this.currentAnalysis ||
      !this.currentAnalysis.findings ||
      !this.currentAnalysis.findings[index]
    ) {
      return;
    }

    this.currentFindingIndex = index;
    this.displayAllFindings();
    this.showView('detailsView');
  }

  displaySettings() {
    if (!this.currentSettings) return;

    const settings = this.currentSettings;

    // Protection level
    const protectionLevel = document.querySelector(
      `input[name="protectionLevel"][value="${settings.protectionLevel}"]`,
    );
    if (protectionLevel) {
      protectionLevel.checked = true;
    }

    // Dark mode
    const darkModeCheckbox = document.getElementById('darkModeCheckbox');
    if (darkModeCheckbox) {
      darkModeCheckbox.checked = settings.darkMode !== false;
    }

    // Language
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) {
      languageSelect.value = settings.language || 'en';
    }

    // Content exclusions
    document.querySelectorAll('input[name="exclusion"]').forEach((input) => {
      const key = input.value;
      input.checked = settings.exclusions && settings.exclusions[key] !== false;
    });
  }

  async saveAllSettings() {
    const settings = { ...this.currentSettings };

    // Get protection level
    const protectionLevel = document.querySelector('input[name="protectionLevel"]:checked');
    if (protectionLevel) {
      settings.protectionLevel = protectionLevel.value;
    }

    // Get dark mode
    const darkModeCheckbox = document.getElementById('darkModeCheckbox');
    if (darkModeCheckbox) {
      settings.darkMode = darkModeCheckbox.checked;
    }

    // Get language
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) {
      settings.language = languageSelect.value;
    }

    // Get exclusions
    const exclusions = {};
    document.querySelectorAll('input[name="exclusion"]').forEach((input) => {
      exclusions[input.value] = input.checked;
    });
    settings.exclusions = exclusions;

    try {
      const response = await this.sendMessage({
        type: 'SAVE_SETTINGS',
        data: settings,
      });

      if (response.success) {
        this.currentSettings = settings;
        this.showNotification(this.t('settingsSavedMsg', '✓ Settings saved successfully'));
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      this.showNotification(this.t('settingsSaveFailedMsg', '✗ Failed to save settings'), 'error');
    }
  }

  async resetSettings() {
    if (!confirm(this.t('confirmResetSettings', 'Are you sure you want to reset all settings to default?'))) {
      return;
    }

    const defaultSettings = {
      protectionLevel: 'cautious',
      darkMode: true,
      exclusions: {
        images: true,
        css: true,
        fonts: true,
        videos: true,
        externalIframes: true,
        cdnLibraries: true,
      },
    };

    try {
      const response = await this.sendMessage({
        type: 'SAVE_SETTINGS',
        data: defaultSettings,
      });

      if (response.success) {
        this.currentSettings = defaultSettings;
        this.displaySettings();
        this.showNotification(this.t('settingsResetMsg', '✓ Settings reset to default'));
      }
    } catch (error) {
      console.error('Error resetting settings:', error);
      this.showNotification(this.t('settingsResetFailedMsg', '✗ Failed to reset settings'), 'error');
    }
  }

  async clearAllData() {
    if (!confirm(this.t('confirmClearData', 'Clear all LucidWebCode data? This cannot be undone.'))) {
      return;
    }

    try {
      const response = await this.sendMessage({ type: 'CLEAR_DATA' });

      if (response.success) {
        this.showNotification(this.t('dataClearMsg', '✓ All data cleared'));
      }
    } catch (error) {
      console.error('Error clearing data:', error);
      this.showNotification(this.t('dataClearFailedMsg', '✗ Failed to clear data'), 'error');
    }
  }

  async trustCurrentSite() {
    if (!this.currentAnalysis) return;

    const domain = this.currentAnalysis.domain;
    const message = this.t(
      'trustSiteAddedMsg',
      'Added {domain} to trusted sites. Refresh the page to apply changes.',
      { domain },
    );
    this.showNotification(message);

    // TODO: Implement trust site logic in Phase 3
  }

  exportFindings() {
    if (!this.currentAnalysis || !this.currentAnalysis.findings) {
      this.showNotification(this.t('noFindingsToExportMsg', 'No findings to export'), 'error');
      return;
    }

    const data = {
      exportDate: new Date().toISOString(),
      url: this.currentAnalysis.url,
      riskScore: this.currentAnalysis.riskScore,
      riskLevel: this.currentAnalysis.riskLevel,
      findings: this.currentAnalysis.findings,
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lucid-findings-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    this.showNotification(this.t('findingsExportedMsg', '✓ Findings exported'));
  }

  async retryAnalysis() {
    this.isAnalyzing = true;
    this.showState('loadingState');
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await this.loadAnalysis();
    this.isAnalyzing = false;
  }

  showView(viewId) {
    // Hide back button for main view
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
      backBtn.style.display = viewId === 'mainView' ? 'none' : 'flex';
    }

    // Update page title
    const pageTitle = document.getElementById('pageTitle');
    const titleKeys = {
      mainView: ['titleMain', 'LucidWebCode'],
      detailsView: ['titleDetails', 'Findings'],
      settingsView: ['titleSettings', 'Settings'],
      helpView: ['titleHelp', 'Help'],
      logsView: ['titleLogs', 'Activity Logs'],
      dashboardView: ['titleDashboard', 'Dashboard'],
      perSiteView: ['titlePerSite', 'Per-site Config'],
      blockerLogsView: ['titleBlockerLogs', 'Blocked Operations'],
    };
    if (pageTitle) {
      const [key, fallback] = titleKeys[viewId] || ['titleMain', 'LucidWebCode'];
      pageTitle.textContent = this.t(key, fallback);
    }

    // Show/hide views
    document.querySelectorAll('.view').forEach((view) => {
      view.classList.remove('active');
    });
    const view = document.getElementById(viewId);
    if (view) {
      view.classList.add('active');
    }
  }

  showState(stateId) {
    document.querySelectorAll('.state').forEach((state) => {
      state.classList.remove('active');
    });
    const state = document.getElementById(stateId);
    if (state) {
      state.classList.add('active');
    }
  }

  showErrorState(message) {
    document.getElementById('errorMessage').textContent = message;
    this.showState('errorState');
  }

  showNotification(message, type = 'success') {
    // Simple notification (can be enhanced in Phase 3)
    console.log(`[${type.toUpperCase()}] ${message}`);
  }

  toggleDarkMode() {
    // If light-mode is NOT active, switch to it; otherwise back to dark
    const goLight = !document.body.classList.contains('light-mode');
    this.updateTheme(goLight);
  }

  updateTheme(lightMode) {
    if (lightMode) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }

    // Keep the settings checkbox in sync
    const darkModeCheckbox = document.getElementById('darkModeCheckbox');
    if (darkModeCheckbox) {
      darkModeCheckbox.checked = !lightMode;
    }

    if (this.currentSettings) {
      this.currentSettings.darkMode = !lightMode;
      this.saveSetting('darkMode', !lightMode);
    }
  }

  applyTheme() {
    if (this.currentSettings && this.currentSettings.darkMode === false) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }

  async saveSetting(key, value) {
    const settings = this.currentSettings || {};
    settings[key] = value;

    try {
      await this.sendMessage({
        type: 'SAVE_SETTINGS',
        data: settings,
      });
      this.currentSettings = settings;
    } catch (error) {
      console.error('Error saving setting:', error);
    }
  }

  // Per-Site Configuration Management

  async showPerSiteView() {
    if (this.currentAnalysis) {
      const domain = this.currentAnalysis.domain;
      await this.loadPerSiteConfig(domain);
    }
    this.showView('perSiteView');
  }

  async loadPerSiteConfig(domain) {
    try {
      const response = await this.sendMessage({
        type: 'GET_PER_SITE_CONFIG',
        data: { domain },
      });

      const config = response.config || {};
      this.displayPerSiteConfig(domain, config);
      await this.loadConfiguredSites();
    } catch (error) {
      console.error('Error loading per-site config:', error);
    }
  }

  displayPerSiteConfig(domain, config) {
    // Site banner
    const siteInfo = document.getElementById('currentSiteInfo');
    siteInfo.innerHTML = `
      <div class="site-info-domain">${this.escapeHTML(domain)}</div>
      <div class="site-info-status">${this.t('configuredOnLabel', 'Configured:')} ${new Date(config.timestamp || Date.now()).toLocaleDateString()}</div>
    `;

    // Protection level
    const protectionLevel =
      config.protectionLevel || 'default';
    const protectionRadio = document.querySelector(
      `input[name="perSiteProtectionLevel"][value="${protectionLevel}"]`,
    );
    if (protectionRadio) {
      protectionRadio.checked = true;
    }

    // Trust rating
    const trustRating = config.trustRating || 0;
    document.querySelectorAll('.trust-star').forEach((button) => {
      const rating = parseInt(button.dataset.rating, 10);
      if (rating <= trustRating) {
        button.classList.add('active');
      } else {
        button.classList.remove('active');
      }
    });
    this.updateTrustLabel(trustRating);

    // Custom exclusions
    document.querySelectorAll('input[name="perSiteExclusion"]').forEach((input) => {
      const key = input.value;
      input.checked = config.customExclusions && config.customExclusions[key];
    });
  }

  setTrustRating(rating) {
    // Highlight stars
    document.querySelectorAll('.trust-star').forEach((button) => {
      const btnRating = parseInt(button.dataset.rating, 10);
      if (btnRating <= rating) {
        button.classList.add('active');
      } else {
        button.classList.remove('active');
      }
    });

    this.updateTrustLabel(rating);
    this.currentTrustRating = rating;
  }

  updateTrustLabel(rating) {
    const labelKeys = {
      0: ['notRated', 'Not rated'],
      1: ['doNotTrust', 'Do not trust'],
      2: ['lowTrust', 'Low trust'],
      3: ['moderateTrust', 'Moderate trust'],
      4: ['highTrust', 'High trust'],
      5: ['fullyTrust', 'Fully trust'],
    };
    const [key, fallback] = labelKeys[rating] || labelKeys[0];
    document.getElementById('trustLabel').textContent = this.t(key, fallback);
  }

  async savePerSiteConfig() {
    if (!this.currentAnalysis) return;

    const domain = this.currentAnalysis.domain;
    const protectionLevel = document.querySelector(
      'input[name="perSiteProtectionLevel"]:checked',
    )?.value;

    const customExclusions = {};
    document.querySelectorAll('input[name="perSiteExclusion"]').forEach((input) => {
      customExclusions[input.value] = input.checked;
    });

    const config = {
      protectionLevel: protectionLevel !== 'default' ? protectionLevel : null,
      trustRating: this.currentTrustRating || 0,
      customExclusions,
      enabled: true,
    };

    try {
      const response = await this.sendMessage({
        type: 'SAVE_PER_SITE_CONFIG',
        data: { domain, config },
      });

      if (response.success) {
        this.showNotification(this.t('configSavedForMsg', '✓ Configuration saved for {domain}', { domain }));
        await this.loadConfiguredSites();
      }
    } catch (error) {
      console.error('Error saving per-site config:', error);
      this.showNotification(this.t('configSaveFailedMsg', '✗ Failed to save configuration'), 'error');
    }
  }

  async removePerSiteConfig() {
    if (!this.currentAnalysis) return;

    const domain = this.currentAnalysis.domain;
    if (!confirm(this.t('confirmRemoveConfigMsg', 'Remove configuration for {domain}?', { domain }))) return;

    try {
      const response = await this.sendMessage({
        type: 'DELETE_PER_SITE_CONFIG',
        data: { domain },
      });

      if (response.success) {
        this.showNotification(this.t('configRemovedForMsg', '✓ Configuration removed for {domain}', { domain }));
        // Reset form
        document.querySelector('input[name="perSiteProtectionLevel"][value="default"]').checked =
          true;
        document.querySelectorAll('.trust-star').forEach((btn) => btn.classList.remove('active'));
        document.getElementById('trustLabel').textContent = this.t('notRated', 'Not rated');
        document.querySelectorAll('input[name="perSiteExclusion"]').forEach((input) => {
          input.checked = false;
        });
        await this.loadConfiguredSites();
      }
    } catch (error) {
      console.error('Error removing per-site config:', error);
      this.showNotification(this.t('configRemoveFailedMsg', '✗ Failed to remove configuration'), 'error');
    }
  }

  async loadConfiguredSites() {
    try {
      const response = await this.sendMessage({
        type: 'GET_ALL_PER_SITE_CONFIGS',
      });

      const configs = response.configs || [];
      this.displayConfiguredSites(configs);
    } catch (error) {
      console.error('Error loading configured sites:', error);
    }
  }

  displayConfiguredSites(configs) {
    const container = document.getElementById('configuredSites');

    if (!configs || configs.length === 0) {
      container.innerHTML = `<div class="no-sites">${this.t('noSitesConfigured', 'No sites configured yet')}</div>`;
      return;
    }

    const protectionLabel = this.t('protectionColonLabel', 'Protection:');
    const trustLabel = this.t('trustColonLabel', 'Trust:');
    const editLabel = this.t('editButton', 'Edit');
    const removeLabel = this.t('removeButton', 'Remove');

    container.innerHTML = configs
      .map(
        (config) => `
      <div class="site-item" data-domain="${this.escapeHTML(config.domain)}">
        <div class="site-item-info">
          <div class="site-item-domain">${this.escapeHTML(config.domain)}</div>
          <div class="site-item-protection">
            ${protectionLabel} ${config.protectionLevel || 'default'} • ${trustLabel} ${'★'.repeat(config.trustRating)}${'☆'.repeat(5 - config.trustRating)}
          </div>
        </div>
        <div class="site-item-actions">
          <button class="site-item-btn edit" onclick="window.popupUI.editSiteConfig('${this.escapeHTML(config.domain)}')">${editLabel}</button>
          <button class="site-item-btn remove" onclick="window.popupUI.removeSiteConfigFromList('${this.escapeHTML(config.domain)}')">${removeLabel}</button>
        </div>
      </div>
    `,
      )
      .join('');
  }

  async editSiteConfig(domain) {
    await this.loadPerSiteConfig(domain);
  }

  async removeSiteConfigFromList(domain) {
    if (!confirm(this.t('confirmRemoveConfigMsg', 'Remove configuration for {domain}?', { domain }))) return;

    try {
      const response = await this.sendMessage({
        type: 'DELETE_PER_SITE_CONFIG',
        data: { domain },
      });

      if (response.success) {
        this.showNotification(this.t('configRemovedForMsg', '✓ Configuration removed for {domain}', { domain }));
        await this.loadConfiguredSites();
      }
    } catch (error) {
      console.error('Error removing site config:', error);
    }
  }

  sendMessage(message) {
    return new Promise((resolve, reject) => {
      try {
        chrome.runtime.sendMessage(message, (response) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else {
            resolve(response || {});
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showBlockerLogsView() {
    this.displayBlockerLogs();
    this.showView('blockerLogsView');
  }

  displayBlockerLogs() {
    const stats = this.currentAnalysis?.blockerStats;
    if (!stats) return;

    const logsList = document.getElementById('blockerLogsList');
    const descKeys = {
      eval: ['evalDesc', 'Dynamic code evaluation via eval()'],
      function: ['functionDesc', 'Dynamic code via Function() constructor'],
      setTimeout: ['setTimeoutDesc', 'Timed code execution via setTimeout(string)'],
      setInterval: ['setIntervalDesc', 'Repeating code via setInterval(string)'],
      dynamicImport: ['dynamicImportDesc', 'Dynamic module imports'],
    };
    const blockedTimesSuffix = this.t('blockedTimesSuffix', 'time(s)');
    const noOpsBlocked = this.t('noOperationsBlocked', 'No operations blocked.');
    const totalLabel = this.t('totalBlockedLabel', 'Total:');
    const opsBlockedSuffix = this.t('dangerousOperationsBlockedSuffix', 'dangerous operation(s) blocked');

    let html = '<div style="padding: 0;">';
    let totalBlocked = 0;

    for (const [op, count] of Object.entries(stats)) {
      if (count > 0) {
        totalBlocked += count;
        const [descKey, descFallback] = descKeys[op] || [null, op];
        const desc = descKey ? this.t(descKey, descFallback) : op;
        html += `<div style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid var(--color-bg-tertiary, #333);">
          <strong style="color: #ef4444;">${op}</strong>
          <div style="font-size: 11px; color: var(--color-text-secondary, #999); margin-top: 3px;">
            ${desc} — <strong>${count}</strong> ${blockedTimesSuffix}
          </div>
        </div>`;
      }
    }

    if (totalBlocked === 0) {
      html += `<p style="color: var(--color-text-secondary);">${noOpsBlocked}</p>`;
    } else {
      html += `<div style="margin-top: 10px; padding-top: 10px; border-top: 2px solid #ef4444; color: #ef4444;">
        <strong>${totalLabel} ${totalBlocked} ${opsBlockedSuffix}</strong>
      </div>`;
    }

    html += '</div>';
    logsList.innerHTML = html;
  }

  // v1.1.0 - Show logs view
  showLogsView() {
    this.displayLogs('all');
    this.showView('logsView');
  }

  // v1.1.0 - Display activity logs with filtering
  async displayLogs(filter = 'all') {
    try {
      const response = await this.sendMessage({
        type: 'GET_LOGS',
        data: { filter, limit: 200 },
      });

      if (!response.success) {
        document.getElementById('logsList').innerHTML = `<p style="color: #999;">${this.t('errorLoadingLogs', 'Error loading logs')}</p>`;
        return;
      }

      const logs = response.logs || [];
      const logsList = document.getElementById('logsList');

      if (logs.length === 0) {
        logsList.innerHTML = `<p style="color: var(--color-text-secondary);">${this.t('noLogsYet', 'No logs available yet. Analyze some pages!')}</p>`;
        return;
      }

      let html = '';
      logs.reverse().forEach(log => {
        const time = new Date(log.timestamp).toLocaleTimeString();
        const levelColor =
          log.level === 'ERROR'
            ? '#ef4444'
            : log.level === 'WARN'
              ? '#fbbf24'
              : '#60a5fa';
        html += `<div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--color-bg-tertiary, #333);">
          <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
            <span style="color: ${levelColor}; font-weight: bold; font-size: 10px;">${log.level}</span>
            <span style="color: var(--color-text-secondary); font-size: 10px;">${time}</span>
          </div>
          <div style="color: var(--color-text);">${this.escapeHTML(log.message)}</div>
          ${log.details?.domain ? `<div style="font-size: 10px; color: #60a5fa;">📍 ${this.escapeHTML(log.details.domain)}</div>` : ''}
        </div>`;
      });

      logsList.innerHTML = html;

      // Update filter button states
      document.getElementById('filterAllBtn').style.opacity = filter === 'all' ? '1' : '0.6';
      document.getElementById('filterFindingsBtn').style.opacity = filter === 'findings' ? '1' : '0.6';
      document.getElementById('filterErrorsBtn').style.opacity = filter === 'errors' ? '1' : '0.6';
    } catch (error) {
      console.error('Error displaying logs:', error);
    }
  }

  // v1.1.0 - Export logs
  async exportLogs() {
    try {
      const response = await this.sendMessage({
        type: 'GET_LOGS',
        data: { limit: 1000 },
      });

      if (!response.success) return;

      const logs = response.logs || [];
      const csv = [
        ['Timestamp', 'Level', 'Category', 'Message', 'Domain', 'Risk Score'],
        ...logs.map(log => [
          new Date(log.timestamp).toISOString(),
          log.level,
          log.category,
          log.message,
          log.details?.domain || '',
          log.details?.riskScore || '',
        ]),
      ]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');

      this.downloadFile(csv, 'lucidwebcode-logs.csv', 'text/csv');
    } catch (error) {
      console.error('Error exporting logs:', error);
    }
  }

  // v1.1.0 - Show dashboard view
  async showDashboardView() {
    await this.displayDashboard();
    this.showView('dashboardView');
  }

  // v1.1.0 - Display dashboard with stats and charts
  async displayDashboard() {
    try {
      // Get statistics
      const statsResp = await this.sendMessage({ type: 'GET_STATISTICS' });
      const stats = statsResp.stats || {};

      // Get dangerous domains
      const domainsResp = await this.sendMessage({ type: 'GET_DANGEROUS_DOMAINS' });
      const domains = domainsResp.domains || [];

      // Update stats cards
      document.getElementById('statAnalyzed').textContent = stats.totalAnalyzed || 0;
      document.getElementById('statThreats').textContent = stats.totalThreatsDetected || 0;
      document.getElementById('statBlocked').textContent = stats.threatsBlocked || 0;
      document.getElementById('statBypasses').textContent = stats.userBypasses || 0;

      // Render pie chart
      this.renderThreatsPieChart(stats.threatsByCategory || {});

      // Display dangerous domains
      this.displayDangerousDomains(domains);
    } catch (error) {
      console.error('Error displaying dashboard:', error);
    }
  }

  // Render pie chart for threats by category
  renderThreatsPieChart(categories) {
    const svg = document.getElementById('threatsPieChart');
    svg.innerHTML = '';

    const data = Object.entries(categories).filter(([_, count]) => count > 0);
    if (data.length === 0) {
      svg.innerHTML = `<text x="50%" y="50%" text-anchor="middle" fill="var(--color-text-secondary)">${this.t('noThreatData', 'No threat data')}</text>`;
      return;
    }

    const total = data.reduce((sum, [_, count]) => sum + count, 0);
    const colors = ['#ef4444', '#f97316', '#fbbf24', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6'];

    let angle = 0;
    let x = 60,
      y = 60,
      radius = 40;

    data.forEach(([category, count], idx) => {
      const percentage = count / total;
      const sliceAngle = percentage * 360;

      const startAngle = (angle * Math.PI) / 180;
      const endAngle = ((angle + sliceAngle) * Math.PI) / 180;

      const x1 = x + radius * Math.cos(startAngle);
      const y1 = y + radius * Math.sin(startAngle);
      const x2 = x + radius * Math.cos(endAngle);
      const y2 = y + radius * Math.sin(endAngle);

      const largeArc = sliceAngle > 180 ? 1 : 0;

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const d = `M ${x} ${y} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      path.setAttribute('d', d);
      path.setAttribute('fill', colors[idx % colors.length]);
      path.setAttribute('opacity', '0.8');
      svg.appendChild(path);

      angle += sliceAngle;
    });

    // Add legend
    let legendY = 110;
    data.forEach(([category, count], idx) => {
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', '10');
      text.setAttribute('y', legendY);
      text.setAttribute('font-size', '10');
      text.setAttribute('fill', 'var(--color-text-secondary)');
      text.textContent = `${category}: ${count}`;
      svg.appendChild(text);
      legendY += 12;
    });
  }

  // Display dangerous domains list
  displayDangerousDomains(domains) {
    const list = document.getElementById('dangerousDomainsList');

    if (domains.length === 0) {
      list.innerHTML = `<p style="color: var(--color-text-secondary); margin: 0;">${this.t('noDangerousDomains', 'No dangerous domains detected')}</p>`;
      return;
    }

    const threatsLabel = this.t('threatsColonLabel', 'Threats:');
    const lastLabel = this.t('lastColonLabel', 'Last:');

    let html = '';
    domains.forEach((domain, idx) => {
      const riskColor = domain.maxRisk >= 80 ? '#ef4444' : domain.maxRisk >= 60 ? '#f97316' : '#fbbf24';
      const lastSeen = new Date(domain.lastSeen).toLocaleDateString();
      html += `<div style="margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid var(--color-bg-tertiary, #333);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span style="font-weight: bold;">${idx + 1}. ${this.escapeHTML(domain.domain)}</span>
          <span style="color: ${riskColor}; font-weight: bold;">${domain.maxRisk}</span>
        </div>
        <div style="font-size: 10px; color: var(--color-text-secondary);">
          ${threatsLabel} ${domain.threatCount} | ${lastLabel} ${lastSeen}
        </div>
      </div>`;
    });

    list.innerHTML = html;
  }

  // v1.1.0 - Apply protection level preset
  async applyPreset(level) {
    if (!this.currentSettings) return;

    this.currentSettings.protectionLevel = level;
    await this.saveAllSettings();
    alert(this.t('presetAppliedMsg', 'Protection level set to: {level}', { level: level.toUpperCase() }));
  }

  // v1.1.0 - Quick export all data
  async quickExportAll() {
    try {
      const response = await this.sendMessage({ type: 'GET_ANALYSIS' });
      const settings = this.currentSettings;

      const data = {
        exportDate: new Date().toISOString(),
        version: '1.0.0',
        settings,
        lastAnalysis: response.analysis,
      };

      const json = JSON.stringify(data, null, 2);
      this.downloadFile(json, 'lucidwebcode-backup.json', 'application/json');
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  }

  // v1.1.0 - Backup settings
  async quickBackupSettings() {
    try {
      const json = JSON.stringify(this.currentSettings, null, 2);
      this.downloadFile(json, 'lucidwebcode-settings.json', 'application/json');
      alert(this.t('settingsBackedUpMsg', 'Settings backed up!'));
    } catch (error) {
      console.error('Error backing up settings:', error);
    }
  }

  // v1.1.0 - Reset to defaults
  async quickResetDefaults() {
    if (!confirm(this.t('confirmResetDefaultsMsg', 'Reset all settings to defaults? This cannot be undone.'))) return;

    this.currentSettings = {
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
    };

    await this.saveAllSettings();
    this.displaySettings();
    alert(this.t('settingsResetDoneMsg', 'Settings reset to defaults!'));
  }

  // v1.1.0 - Import settings from JSON file
  async quickImportSettings(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const fileContent = await file.text();
      const importedSettings = JSON.parse(fileContent);

      // Validate that it has the expected structure
      if (!importedSettings.protectionLevel && !importedSettings.exclusions && !importedSettings.language) {
        throw new Error(this.t('invalidSettingsFile', 'Invalid settings file'));
      }

      // Merge with current settings (don't overwrite everything, just update what's there)
      this.currentSettings = { ...this.currentSettings, ...importedSettings };
      await this.saveAllSettings();
      this.displaySettings();

      this.showNotification(this.t('importSuccessMsg', '✓ Settings imported successfully!'));
    } catch (error) {
      const errorMsg = error.message || 'Unknown error';
      this.showNotification(
        this.t('importFailedMsg', '✗ Failed to import: {error}', { error: errorMsg }),
        'error',
      );
    }

    // Reset file input so selecting the same file again triggers change event
    event.target.value = '';
  }

  // Helper: download file
  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.popupUI = new PopupUI();
  });
} else {
  window.popupUI = new PopupUI();
}
