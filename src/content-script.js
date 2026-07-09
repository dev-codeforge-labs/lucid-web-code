// Content script injected into every page
// Captures page content and sends for analysis

const isFirefox = typeof InstallTrigger !== 'undefined';

(async () => {
  try {
    // Extract page content
    const html = document.documentElement.outerHTML;
    const url = window.location.href;
    const domain = new URL(url).hostname;

    // Get user config from storage
    let userConfig = null;
    try {
      const stored = await chrome.storage.sync.get('lucid_settings');
      userConfig = stored.lucid_settings || {};
    } catch (e) {
      console.log('Could not load settings:', e);
    }

    // Send to background for analysis
    chrome.runtime.sendMessage(
      {
        type: 'ANALYZE_PAGE',
        data: {
          html,
          url,
          domain,
          timestamp: Date.now(),
        },
        config: userConfig,
      },
      (response) => {
        if (response && response.success) {
          // Store current analysis in sessionStorage for popup access
          sessionStorage.setItem(
            'lucid_current_analysis',
            JSON.stringify(response.results),
          );

          // If Paranoid mode + high risk + Firefox, inject blocker
          if (isFirefox && response.shouldBlock) {
            injectBlocker();
          }
        }
      },
    );
  } catch (error) {
    console.error('[LucidWebCode] Content script error:', error);
  }
})();

// Inject the blocker script into page context
function injectBlocker() {
  try {
    // Fetch the blocker script
    const scriptUrl = chrome.runtime.getURL('scripts/blocker.js');
    fetch(scriptUrl)
      .then(r => r.text())
      .then(code => {
        // Create a script element and inject into page
        const script = document.createElement('script');
        script.textContent = code;
        script.setAttribute('data-lucidwebcode', 'blocker');

        // Inject early, before other scripts
        if (document.documentElement.firstChild) {
          document.documentElement.insertBefore(script, document.documentElement.firstChild);
        } else {
          document.documentElement.appendChild(script);
        }

        // Listen for blocker stats from page
        window.addEventListener('message', (event) => {
          if (event.source !== window) return;
          if (event.data.type === '__lucidwebcode_blocker_stats__') {
            // Store in sessionStorage for popup to access
            sessionStorage.setItem(
              'lucid_blocker_stats',
              JSON.stringify(event.data.blocked),
            );

            // Send stats back to background
            chrome.runtime.sendMessage({
              type: 'BLOCKER_STATS',
              blocked: event.data.blocked,
              url: window.location.href,
            }).catch(e => console.log('Could not send blocker stats:', e));
          }
        });
      })
      .catch(e => console.error('[LucidWebCode] Failed to inject blocker:', e));
  } catch (error) {
    console.error('[LucidWebCode] Blocker injection error:', error);
  }
}

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_CURRENT_ANALYSIS') {
    const analysis = sessionStorage.getItem('lucid_current_analysis');
    sendResponse({
      analysis: analysis ? JSON.parse(analysis) : null,
    });
  } else if (request.type === 'INJECT_BLOCKER') {
    // Fallback: inject blocker on demand from background
    injectBlocker();
    sendResponse({ success: true });
  }
});
