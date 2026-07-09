// Browser API abstraction layer for Chrome/Firefox compatibility

const BrowserAPI = {
  // Detect browser
  isChrome: () => {
    return typeof chrome !== 'undefined' && !chrome.runtime.getBrowserInfo;
  },

  isFirefox: () => {
    return (
      typeof browser !== 'undefined' ||
      (typeof chrome !== 'undefined' && chrome.runtime.getBrowserInfo)
    );
  },

  // Get current browser instance
  getBrowser: () => {
    return typeof browser !== 'undefined' ? browser : chrome;
  },

  // Storage API
  storage: {
    set: async (data, area = 'local') => {
      const api = BrowserAPI.getBrowser().storage[area];
      return new Promise((resolve, reject) => {
        api.set(data, () => {
          if (BrowserAPI.getBrowser().runtime.lastError) {
            reject(BrowserAPI.getBrowser().runtime.lastError);
          } else {
            resolve();
          }
        });
      });
    },

    get: async (keys = null, area = 'local') => {
      const api = BrowserAPI.getBrowser().storage[area];
      return new Promise((resolve, reject) => {
        api.get(keys, (result) => {
          if (BrowserAPI.getBrowser().runtime.lastError) {
            reject(BrowserAPI.getBrowser().runtime.lastError);
          } else {
            resolve(result);
          }
        });
      });
    },

    remove: async (keys, area = 'local') => {
      const api = BrowserAPI.getBrowser().storage[area];
      return new Promise((resolve, reject) => {
        api.remove(keys, () => {
          if (BrowserAPI.getBrowser().runtime.lastError) {
            reject(BrowserAPI.getBrowser().runtime.lastError);
          } else {
            resolve();
          }
        });
      });
    },

    clear: async (area = 'local') => {
      const api = BrowserAPI.getBrowser().storage[area];
      return new Promise((resolve, reject) => {
        api.clear(() => {
          if (BrowserAPI.getBrowser().runtime.lastError) {
            reject(BrowserAPI.getBrowser().runtime.lastError);
          } else {
            resolve();
          }
        });
      });
    },
  },

  // Runtime messages
  sendMessage: async (message, tabId = null) => {
    const browser = BrowserAPI.getBrowser();
    return new Promise((resolve, reject) => {
      if (tabId) {
        browser.tabs.sendMessage(tabId, message, (response) => {
          if (browser.runtime.lastError) {
            reject(browser.runtime.lastError);
          } else {
            resolve(response);
          }
        });
      } else {
        browser.runtime.sendMessage(message, (response) => {
          if (browser.runtime.lastError) {
            reject(browser.runtime.lastError);
          } else {
            resolve(response);
          }
        });
      }
    });
  },

  onMessage: {
    addListener: (callback) => {
      BrowserAPI.getBrowser().runtime.onMessage.addListener((message, sender, sendResponse) => {
        callback(message, sender, sendResponse);
      });
    },
  },

  // Get active tab
  getActiveTab: async () => {
    return new Promise((resolve, reject) => {
      BrowserAPI.getBrowser().tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (BrowserAPI.getBrowser().runtime.lastError) {
          reject(BrowserAPI.getBrowser().runtime.lastError);
        } else {
          resolve(tabs[0]);
        }
      });
    });
  },

  // Inject content script
  executeScript: async (tabId, details) => {
    return new Promise((resolve, reject) => {
      BrowserAPI.getBrowser().tabs.executeScript(tabId, details, () => {
        if (BrowserAPI.getBrowser().runtime.lastError) {
          reject(BrowserAPI.getBrowser().runtime.lastError);
        } else {
          resolve();
        }
      });
    });
  },

  // i18n
  getMessage: (key, substitutions = null) => {
    return BrowserAPI.getBrowser().i18n.getMessage(key, substitutions);
  },

  getUILanguage: () => {
    return BrowserAPI.getBrowser().i18n.getUILanguage();
  },

  // Extension URLs
  getURL: (path) => {
    return BrowserAPI.getBrowser().runtime.getURL(path);
  },

  // Get extension ID
  getExtensionId: () => {
    return BrowserAPI.getBrowser().runtime.id;
  },

  // Open new tab
  openTab: async (url) => {
    return new Promise((resolve, reject) => {
      BrowserAPI.getBrowser().tabs.create({ url }, (tab) => {
        if (BrowserAPI.getBrowser().runtime.lastError) {
          reject(BrowserAPI.getBrowser().runtime.lastError);
        } else {
          resolve(tab);
        }
      });
    });
  },

  // Get all tabs
  getAllTabs: async () => {
    return new Promise((resolve, reject) => {
      BrowserAPI.getBrowser().tabs.query({}, (tabs) => {
        if (BrowserAPI.getBrowser().runtime.lastError) {
          reject(BrowserAPI.getBrowser().runtime.lastError);
        } else {
          resolve(tabs);
        }
      });
    });
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = BrowserAPI;
}
