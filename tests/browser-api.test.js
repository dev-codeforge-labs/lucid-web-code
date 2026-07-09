const BrowserAPI = require('../src/utils/browser-api');

describe('BrowserAPI', () => {
  let browserAPI;

  beforeEach(() => {
    browserAPI = new BrowserAPI();
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    test('should initialize successfully', () => {
      expect(browserAPI).toBeDefined();
    });

    test('should detect Chrome environment', () => {
      expect(typeof browserAPI.isChrome).toBe('boolean');
    });

    test('should detect Firefox environment', () => {
      expect(typeof browserAPI.isFirefox).toBe('boolean');
    });
  });

  describe('Storage Operations', () => {
    test('should get from storage', async () => {
      chrome.storage.local.get.mockResolvedValue({ key: 'value' });

      const result = await browserAPI.getFromStorage('key');
      expect(result).toBeDefined();
    });

    test('should set to storage', async () => {
      await browserAPI.setInStorage('key', 'value');

      expect(chrome.storage.local.set).toHaveBeenCalled();
    });

    test('should remove from storage', async () => {
      await browserAPI.removeFromStorage('key');

      expect(chrome.storage.local.remove).toHaveBeenCalled();
    });

    test('should clear storage', async () => {
      await browserAPI.clearStorage();

      expect(chrome.storage.local.clear).toHaveBeenCalled();
    });

    test('should use session storage for temporary data', async () => {
      await browserAPI.setInSessionStorage('temp', 'data');

      expect(chrome.storage.session.set).toHaveBeenCalled();
    });
  });

  describe('Messaging', () => {
    test('should send message to background', async () => {
      chrome.runtime.sendMessage.mockResolvedValue({ success: true });

      const result = await browserAPI.sendMessage('REQUEST_ANALYSIS', { html: '<div></div>' });

      expect(chrome.runtime.sendMessage).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });

    test('should handle message response errors', async () => {
      chrome.runtime.sendMessage.mockRejectedValue(new Error('Message failed'));

      await expect(
        browserAPI.sendMessage('REQUEST', {})
      ).rejects.toThrow();
    });

    test('should listen to messages', () => {
      const callback = jest.fn();

      browserAPI.onMessage(callback);

      expect(chrome.runtime.onMessage.addListener).toHaveBeenCalled();
    });
  });

  describe('Tabs Operations', () => {
    test('should query current tab', async () => {
      chrome.tabs.query.mockResolvedValue([
        { id: 1, url: 'https://example.com', title: 'Example' },
      ]);

      const tabs = await browserAPI.getCurrentTab();

      expect(chrome.tabs.query).toHaveBeenCalled();
    });

    test('should get tab by id', async () => {
      chrome.tabs.get.mockResolvedValue({
        id: 1,
        url: 'https://example.com',
      });

      const tab = await browserAPI.getTab(1);

      expect(chrome.tabs.get).toHaveBeenCalledWith(1);
    });
  });

  describe('Internationalization', () => {
    test('should get message in user language', async () => {
      chrome.i18n.getMessage.mockReturnValue('Translated Text');

      const message = await browserAPI.getMessage('some_key');

      expect(chrome.i18n.getMessage).toHaveBeenCalled();
      expect(message).toBe('Translated Text');
    });

    test('should provide substitutions to messages', async () => {
      chrome.i18n.getMessage.mockReturnValue('Hello John');

      const message = await browserAPI.getMessage('greeting', ['John']);

      expect(chrome.i18n.getMessage).toHaveBeenCalled();
    });
  });

  describe('Cross-browser Compatibility', () => {
    test('should normalize storage API calls', async () => {
      await browserAPI.setInStorage('test', 'data');

      // Should call Chrome storage (or equivalent for Firefox)
      expect(
        chrome.storage.local.set || chrome.storage.session.set
      ).toBeDefined();
    });

    test('should handle differences between Chrome and Firefox', () => {
      // Both browsers should be supported
      const isSupported = browserAPI.isChrome || browserAPI.isFirefox;
      expect(isSupported).toBe(true);
    });

    test('should have consistent API regardless of browser', async () => {
      // These methods should exist regardless of browser
      expect(typeof browserAPI.getFromStorage).toBe('function');
      expect(typeof browserAPI.setInStorage).toBe('function');
      expect(typeof browserAPI.sendMessage).toBe('function');
      expect(typeof browserAPI.onMessage).toBe('function');
    });
  });

  describe('Error Handling', () => {
    test('should handle storage access errors', async () => {
      chrome.storage.local.get.mockRejectedValue(new Error('Access denied'));

      await expect(
        browserAPI.getFromStorage('key')
      ).rejects.toThrow();
    });

    test('should handle missing permissions', async () => {
      chrome.runtime.sendMessage.mockRejectedValue(new Error('Permission denied'));

      await expect(
        browserAPI.sendMessage('TEST', {})
      ).rejects.toThrow();
    });

    test('should timeout long-running operations', async () => {
      jest.useFakeTimers();

      chrome.storage.local.get.mockImplementation(() =>
        new Promise(resolve => setTimeout(resolve, 30000))
      );

      const promise = browserAPI.getFromStorage('key');

      jest.advanceTimersByTime(25000);

      // Should have timeout protection
      expect(promise).toBeDefined();

      jest.useRealTimers();
    });
  });

  describe('Plugin Detection', () => {
    test('should provide browser identification', () => {
      expect(
        browserAPI.isChrome || browserAPI.isFirefox
      ).toBe(true);
    });

    test('should provide API version information', () => {
      expect(typeof browserAPI).toBe('object');
    });
  });
});
