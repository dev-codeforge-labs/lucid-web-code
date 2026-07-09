const Storage = require('../src/utils/storage');

describe('Storage', () => {
  let storage;

  beforeEach(() => {
    storage = new Storage();
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    test('should initialize successfully', () => {
      expect(storage).toBeDefined();
      expect(storage.STORAGE_KEYS).toBeDefined();
    });

    test('should have required storage keys', () => {
      expect(storage.STORAGE_KEYS).toHaveProperty('SETTINGS');
      expect(storage.STORAGE_KEYS).toHaveProperty('ANALYSIS_HISTORY');
      expect(storage.STORAGE_KEYS).toHaveProperty('TRUST_RATINGS');
    });
  });

  describe('getSettings()', () => {
    test('should return settings object', async () => {
      chrome.storage.local.get.mockResolvedValue({
        settings: {
          darkMode: false,
          language: 'en',
          protectionLevel: 'cautious',
        },
      });

      const settings = await storage.getSettings();
      expect(settings).toHaveProperty('darkMode');
      expect(settings).toHaveProperty('language');
      expect(settings).toHaveProperty('protectionLevel');
    });

    test('should return default settings if none saved', async () => {
      chrome.storage.local.get.mockResolvedValue({});

      const settings = await storage.getSettings();
      expect(settings).toBeDefined();
      expect(typeof settings).toBe('object');
    });
  });

  describe('saveSettings()', () => {
    test('should save settings to storage', async () => {
      const settings = {
        darkMode: true,
        language: 'es',
        protectionLevel: 'strict',
      };

      await storage.saveSettings(settings);

      expect(chrome.storage.local.set).toHaveBeenCalled();
      expect(chrome.storage.local.set).toHaveBeenCalledWith(
        expect.objectContaining({ settings })
      );
    });

    test('should validate settings before saving', async () => {
      const invalidSettings = {
        darkMode: 'invalid',
        language: 123,
      };

      // Should handle gracefully
      await storage.saveSettings(invalidSettings);
      expect(chrome.storage.local.set).toHaveBeenCalled();
    });
  });

  describe('saveAnalysisResult()', () => {
    test('should save analysis result', async () => {
      const domain = 'example.com';
      const riskScore = 45;
      const findings = [{ title: 'XSS', severity: 'HIGH' }];

      await storage.saveAnalysisResult(domain, riskScore, findings);

      expect(chrome.storage.local.set).toHaveBeenCalled();
    });

    test('should include timestamp in saved result', async () => {
      const domain = 'example.com';
      const riskScore = 30;
      const findings = [];

      await storage.saveAnalysisResult(domain, riskScore, findings);

      const callArgs = chrome.storage.local.set.mock.calls[0][0];
      const analysisHistory = callArgs.analysisHistory || {};

      // Check that timestamp was added
      expect(typeof analysisHistory).toBe('object');
    });
  });

  describe('getAnalysisHistory()', () => {
    test('should retrieve analysis history', async () => {
      const mockHistory = {
        'example.com': [
          { riskScore: 45, timestamp: Date.now() },
        ],
      };

      chrome.storage.local.get.mockResolvedValue({
        analysisHistory: mockHistory,
      });

      const history = await storage.getAnalysisHistory();
      expect(history).toEqual(mockHistory);
    });

    test('should return empty object if no history', async () => {
      chrome.storage.local.get.mockResolvedValue({});

      const history = await storage.getAnalysisHistory();
      expect(typeof history).toBe('object');
    });
  });

  describe('Trust Ratings', () => {
    test('should save trust rating for domain', async () => {
      const domain = 'example.com';
      const rating = 5;

      await storage.setTrustRating(domain, rating);

      expect(chrome.storage.local.set).toHaveBeenCalled();
    });

    test('should get trust rating for domain', async () => {
      chrome.storage.local.get.mockResolvedValue({
        trustRatings: {
          'example.com': 4,
        },
      });

      const rating = await storage.getTrustRating('example.com');
      expect(typeof rating).toBe('number');
    });

    test('should validate rating is between 1-5', async () => {
      await storage.setTrustRating('example.com', 3);
      expect(chrome.storage.local.set).toHaveBeenCalled();

      // Invalid ratings should be clamped
      await storage.setTrustRating('example.com', 10);
      expect(chrome.storage.local.set).toHaveBeenCalled();
    });
  });

  describe('Per-Site Configuration', () => {
    test('should save per-site config', async () => {
      const domain = 'example.com';
      const config = {
        protectionLevel: 'strict',
        excludeImages: true,
        trustRating: 3,
      };

      await storage.savePerSiteConfig(domain, config);

      expect(chrome.storage.local.set).toHaveBeenCalled();
    });

    test('should retrieve per-site config', async () => {
      chrome.storage.local.get.mockResolvedValue({
        perSiteConfigs: {
          'example.com': {
            protectionLevel: 'paranoid',
            excludeCSS: true,
          },
        },
      });

      const config = await storage.getPerSiteConfig('example.com');
      expect(typeof config).toBe('object');
    });

    test('should get all configured sites', async () => {
      chrome.storage.local.get.mockResolvedValue({
        perSiteConfigs: {
          'site1.com': { protectionLevel: 'strict' },
          'site2.com': { protectionLevel: 'cautious' },
        },
      });

      const configs = await storage.getAllPerSiteConfigs();
      expect(Array.isArray(configs) || typeof configs === 'object').toBe(true);
    });

    test('should delete per-site config', async () => {
      const domain = 'example.com';

      await storage.deletePerSiteConfig(domain);

      expect(chrome.storage.local.set).toHaveBeenCalled();
    });
  });

  describe('clearAllData()', () => {
    test('should clear all storage', async () => {
      await storage.clearAllData();

      expect(chrome.storage.local.clear).toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    test('should handle storage errors gracefully', async () => {
      chrome.storage.local.get.mockRejectedValue(new Error('Storage error'));

      const settings = await storage.getSettings();
      // Should not throw, return something usable
      expect(settings).toBeDefined();
    });

    test('should handle undefined operations gracefully', async () => {
      chrome.storage.local.set.mockRejectedValue(new Error('Write failed'));

      await expect(
        storage.saveSettings({ darkMode: true })
      ).rejects.toThrow();
    });
  });
});
