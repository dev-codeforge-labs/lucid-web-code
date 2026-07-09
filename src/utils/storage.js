// Storage abstraction layer for managing extension data
// Uses Chrome Storage API for settings and IndexedDB for larger datasets

class StorageManager {
  constructor() {
    this.db = null;
    this.dbName = 'LucidWebCode';
    this.dbVersion = 1;
    this.initPromise = this.initDatabase();
  }

  // Initialize IndexedDB
  async initDatabase() {
    return new Promise((resolve, reject) => {
      if (!globalThis.indexedDB) {
        console.warn('IndexedDB not available, using localStorage fallback');
        resolve();
        return;
      }

      const request = globalThis.indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        console.error('Failed to open IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create object stores
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }

        if (!db.objectStoreNames.contains('analysisHistory')) {
          const historyStore = db.createObjectStore('analysisHistory', {
            keyPath: 'id',
            autoIncrement: true,
          });
          historyStore.createIndex('url', 'url', { unique: false });
          historyStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('trustRatings')) {
          db.createObjectStore('trustRatings', { keyPath: 'domain' });
        }

        if (!db.objectStoreNames.contains('statistics')) {
          db.createObjectStore('statistics', { keyPath: 'key' });
        }

        if (!db.objectStoreNames.contains('logs')) {
          const logsStore = db.createObjectStore('logs', {
            keyPath: 'id',
            autoIncrement: true,
          });
          logsStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  // Save user settings (Chrome Storage API - syncs across devices)
  async saveSettings(settings) {
    await BrowserAPI.storage.set({ lucid_settings: settings }, 'sync');
  }

  // Load user settings
  async loadSettings() {
    const result = await BrowserAPI.storage.get('lucid_settings', 'sync');
    return result.lucid_settings || null;
  }

  // Save analysis result to IndexedDB
  async saveAnalysisResult(url, riskScore, findings, userAction = null) {
    await this.initPromise;

    if (!this.db) {
      console.warn('IndexedDB unavailable, skipping analysis save');
      return;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['analysisHistory'], 'readwrite');
      const store = transaction.objectStore('analysisHistory');

      const result = {
        url,
        timestamp: Date.now(),
        riskScore,
        findings: findings.length,
        userAction,
        findingsDetail: findings,
      };

      const request = store.add(result);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  // Get analysis history for a domain
  async getAnalysisHistory(domain, limit = 50) {
    await this.initPromise;

    if (!this.db) {
      return [];
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['analysisHistory'], 'readonly');
      const store = transaction.objectStore('analysisHistory');
      const index = store.index('url');

      const range = IDBKeyRange.only(domain);
      const request = index.getAll(range, limit);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || []);
    });
  }

  // Save trust rating for a domain
  async saveTrustRating(domain, rating, trustLevel = 3) {
    await this.initPromise;

    if (!this.db) {
      console.warn('IndexedDB unavailable, skipping trust rating');
      return;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['trustRatings'], 'readwrite');
      const store = transaction.objectStore('trustRatings');

      const data = {
        domain,
        rating, // 1-5 stars
        trustLevel, // 1-5
        timestamp: Date.now(),
      };

      const request = store.put(data);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  // Get trust rating for domain
  async getTrustRating(domain) {
    await this.initPromise;

    if (!this.db) {
      return null;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['trustRatings'], 'readonly');
      const store = transaction.objectStore('trustRatings');

      const request = store.get(domain);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  // Save statistics
  async saveStatistics(stats) {
    await this.initPromise;

    if (!this.db) {
      console.warn('IndexedDB unavailable, skipping statistics');
      return;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['statistics'], 'readwrite');
      const store = transaction.objectStore('statistics');

      const data = {
        key: 'global_stats',
        ...stats,
        lastUpdated: Date.now(),
      };

      const request = store.put(data);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  // Get statistics
  async getStatistics() {
    await this.initPromise;

    if (!this.db) {
      return null;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['statistics'], 'readonly');
      const store = transaction.objectStore('statistics');

      const request = store.get('global_stats');

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  // Save log entry
  async saveLog(level, category, message, details = {}) {
    await this.initPromise;

    if (!this.db) {
      return;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['logs'], 'readwrite');
      const store = transaction.objectStore('logs');

      const logEntry = {
        timestamp: Date.now(),
        level,
        category,
        message,
        details,
      };

      const request = store.add(logEntry);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  // Get logs
  async getLogs(limit = 100) {
    await this.initPromise;

    if (!this.db) {
      return [];
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['logs'], 'readonly');
      const store = transaction.objectStore('logs');

      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const allLogs = request.result || [];
        // Return last N logs
        resolve(allLogs.slice(-limit));
      };
    });
  }

  // Clear all data
  async clearAll() {
    await this.initPromise;

    if (!this.db) {
      await BrowserAPI.storage.clear('sync');
      return;
    }

    const stores = [
      'settings',
      'analysisHistory',
      'trustRatings',
      'statistics',
      'logs',
    ];

    for (const storeName of stores) {
      await new Promise((resolve, reject) => {
        const transaction = this.db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.clear();

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
      });
    }

    await BrowserAPI.storage.clear('sync');
  }

  // Per-Site Configuration
  async savePerSiteConfig(domain, config) {
    await this.initPromise;

    if (!this.db) {
      console.warn('IndexedDB unavailable, skipping per-site config');
      return;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['trustRatings'], 'readwrite');
      const store = transaction.objectStore('trustRatings');

      const data = {
        domain,
        protectionLevel: config.protectionLevel,
        trustRating: config.trustRating,
        customExclusions: config.customExclusions || {},
        enabled: config.enabled !== false,
        timestamp: Date.now(),
      };

      const request = store.put(data);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  // Get per-site config
  async getPerSiteConfig(domain) {
    await this.initPromise;

    if (!this.db) {
      return null;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['trustRatings'], 'readonly');
      const store = transaction.objectStore('trustRatings');

      const request = store.get(domain);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  // Get all per-site configs
  async getAllPerSiteConfigs() {
    await this.initPromise;

    if (!this.db) {
      return [];
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['trustRatings'], 'readonly');
      const store = transaction.objectStore('trustRatings');

      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || []);
    });
  }

  // Delete per-site config
  async deletePerSiteConfig(domain) {
    await this.initPromise;

    if (!this.db) {
      return;
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['trustRatings'], 'readwrite');
      const store = transaction.objectStore('trustRatings');

      const request = store.delete(domain);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  // Export data as JSON
  async exportData() {
    const settings = await this.loadSettings();
    const stats = await this.getStatistics();
    const logs = await this.getLogs(1000);
    const perSiteConfigs = await this.getAllPerSiteConfigs();

    return {
      exportDate: new Date().toISOString(),
      version: '1.0.0',
      settings,
      perSiteConfigs,
      statistics: stats,
      logs,
    };
  }
}

// Create singleton
const StorageManagerInstance = new StorageManager();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = StorageManagerInstance;
}
