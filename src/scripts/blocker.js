/* LucidWebCode Blocker - Injected script for Paranoid mode blocking
   Only injected in Firefox when: Paranoid mode + risk score >= 61

   BEST-EFFORT ONLY - NOT A SECURITY BOUNDARY.
   This runs after document_idle, i.e. after the page's own scripts have
   already had a chance to execute, so it cannot stop an attack that ran
   before injection. The patched globals (eval, Function, setTimeout,
   setInterval) can also be trivially bypassed by a page that captured
   references to them earlier, and the injected <meta> CSP tag has no
   effect on content the browser already parsed. Treat any "blocked"
   counter from this script as a lower bound, never as proof nothing
   dangerous ran. Real, tamper-resistant blocking of network-level
   threats (known miner/phishing domains) is handled separately via
   declarativeNetRequest (see src/rules/malicious_domains.json), which
   the browser enforces before a request is even sent.
*/

(function() {
  'use strict';

  const BLOCKER_ID = '__lucidwebcode_blocker__';

  // Prevent multiple injections
  if (window[BLOCKER_ID]) return;
  window[BLOCKER_ID] = true;

  // Track blocked operations for logging
  const blocked = {
    eval: 0,
    function: 0,
    setTimeout: 0,
    setInterval: 0,
    dynamicImport: 0,
  };

  // Helper: create error with context
  const blockError = (operation, snippet) => {
    const msg = `LucidWebCode Paranoid mode blocked: ${operation}`;
    const err = new Error(msg);
    if (snippet) {
      err.context = snippet.substring(0, 100);
    }
    return err;
  };

  // 1. Block eval()
  const originalEval = window.eval;
  window.eval = function(code) {
    blocked.eval++;
    console.warn('LucidWebCode: eval() blocked (Paranoid mode)', code?.substring?.(0, 50));
    throw blockError('eval()', code);
  };

  // 2. Block Function constructor
  const OriginalFunction = window.Function;
  window.Function = new Proxy(OriginalFunction, {
    construct(target, args) {
      blocked.function++;
      const lastArg = args[args.length - 1] || '';
      console.warn('LucidWebCode: Function() constructor blocked (Paranoid mode)',
                   lastArg.substring?.(0, 50));
      throw blockError('Function()', lastArg);
    },
    apply(target, thisArg, args) {
      blocked.function++;
      const lastArg = args[args.length - 1] || '';
      console.warn('LucidWebCode: Function() call blocked (Paranoid mode)',
                   lastArg.substring?.(0, 50));
      throw blockError('Function()', lastArg);
    }
  });

  // 3. Block setTimeout with string code
  const originalSetTimeout = window.setTimeout;
  window.setTimeout = function(callback, delay, ...args) {
    if (typeof callback === 'string') {
      blocked.setTimeout++;
      console.warn('LucidWebCode: setTimeout(string) blocked (Paranoid mode)',
                   callback.substring(0, 50));
      throw blockError('setTimeout(string)', callback);
    }
    return originalSetTimeout.call(this, callback, delay, ...args);
  };
  // Preserve properties
  Object.setPrototypeOf(window.setTimeout, originalSetTimeout);

  // 4. Block setInterval with string code
  const originalSetInterval = window.setInterval;
  window.setInterval = function(callback, delay, ...args) {
    if (typeof callback === 'string') {
      blocked.setInterval++;
      console.warn('LucidWebCode: setInterval(string) blocked (Paranoid mode)',
                   callback.substring(0, 50));
      throw blockError('setInterval(string)', callback);
    }
    return originalSetInterval.call(this, callback, delay, ...args);
  };
  // Preserve properties
  Object.setPrototypeOf(window.setInterval, originalSetInterval);

  // 5. Block dynamic import if possible (limited in MV3)
  if (window.import) {
    const originalImport = window.import;
    window.import = function(...args) {
      blocked.dynamicImport++;
      console.warn('LucidWebCode: dynamic import blocked (Paranoid mode)', args[0]);
      throw blockError('import()', args[0]);
    };
  }

  // 6. Inject restrictive CSP meta tag
  const cspMeta = document.createElement('meta');
  cspMeta.httpEquiv = 'Content-Security-Policy';
  cspMeta.content = [
    "script-src 'self' 'wasm-unsafe-eval'",  // Allow safe scripts only
    "object-src 'none'",                       // Block plugins
    "base-uri 'self'",                        // Restrict base URL
  ].join('; ');

  // Try to inject early (before other scripts load)
  if (document.head) {
    document.head.insertBefore(cspMeta, document.head.firstChild);
  } else {
    // Fallback: inject when DOM ready
    document.addEventListener('DOMContentLoaded', () => {
      if (!document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
        document.head?.insertBefore(cspMeta, document.head.firstChild);
      }
    }, { once: true });
  }

  // 7. Post stats back to extension
  window.postMessage({
    type: '__lucidwebcode_blocker_stats__',
    blocked: blocked,
    timestamp: Date.now(),
  }, '*');

  console.log('LucidWebCode Paranoid Blocker activated - dangerous operations blocked');
})();
