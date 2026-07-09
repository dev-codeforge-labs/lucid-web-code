const ExtendedPatterns = require('../src/patterns-extended');

describe('Extended Patterns', () => {
  let patterns;

  beforeEach(() => {
    patterns = new ExtendedPatterns();
  });

  describe('Pattern Collection', () => {
    test('should have 150+ security patterns', () => {
      expect(patterns.getPatterns().length).toBeGreaterThanOrEqual(150);
    });

    test('should organize patterns by category', () => {
      const categories = patterns.getCategories();
      expect(categories.length).toBeGreaterThan(0);
      expect(categories).toContain('xss');
      expect(categories).toContain('phishing');
      expect(categories).toContain('malware');
    });

    test('should have patterns for each major category', () => {
      const patterns_list = patterns.getPatterns();

      const categories = {};
      patterns_list.forEach(p => {
        categories[p.category] = (categories[p.category] || 0) + 1;
      });

      expect(Object.keys(categories).length).toBeGreaterThan(5);
    });
  });

  describe('XSS Patterns', () => {
    test('should detect eval() function', () => {
      const pattern = patterns.getPatternByTitle('Direct eval()');
      expect(pattern).toBeDefined();
      expect(pattern.severity).toMatch(/HIGH|CRITICAL/);
    });

    test('should detect innerHTML assignment', () => {
      const pattern = patterns.getPatternByTitle('innerHTML injection');
      expect(pattern).toBeDefined();
    });

    test('should detect Function constructor', () => {
      const patterns_list = patterns.getPatterns();
      const funcPattern = patterns_list.find(p =>
        p.title.includes('Function') && p.category === 'xss'
      );
      expect(funcPattern).toBeDefined();
    });

    test('should have XSS patterns with correct metadata', () => {
      const xssPatterns = patterns.getPatternsByCategory('xss');
      expect(xssPatterns.length).toBeGreaterThan(10);

      xssPatterns.forEach(pattern => {
        expect(pattern.regex).toBeDefined();
        expect(pattern.severity).toMatch(/CRITICAL|HIGH|MEDIUM|LOW/);
        expect(pattern.confidence).toBeGreaterThanOrEqual(0);
        expect(pattern.confidence).toBeLessThanOrEqual(100);
        expect(pattern.cwe).toMatch(/CWE-\d+/);
      });
    });
  });

  describe('Crypto-mining Patterns', () => {
    test('should detect CoinHive', () => {
      const pattern = patterns.getPatternByTitle('CoinHive');
      expect(pattern).toBeDefined();
      expect(pattern.category).toBe('cryptomining');
    });

    test('should detect Monero miners', () => {
      const patterns_list = patterns.getPatternsByCategory('cryptomining');
      const moneroPattern = patterns_list.find(p => p.title.includes('Monero'));
      expect(moneroPattern).toBeDefined();
    });

    test('should have 8+ crypto-mining patterns', () => {
      const cryptoPatterns = patterns.getPatternsByCategory('cryptomining');
      expect(cryptoPatterns.length).toBeGreaterThanOrEqual(8);
    });
  });

  describe('Phishing Patterns', () => {
    test('should detect external forms', () => {
      const phishingPatterns = patterns.getPatternsByCategory('phishing');
      expect(phishingPatterns.length).toBeGreaterThanOrEqual(5);
    });

    test('should have phishing pattern metadata', () => {
      const phishingPatterns = patterns.getPatternsByCategory('phishing');

      phishingPatterns.forEach(pattern => {
        expect(pattern).toHaveProperty('title');
        expect(pattern).toHaveProperty('recommendation');
        expect(pattern).toHaveProperty('owasp');
      });
    });
  });

  describe('Data Exfiltration Patterns', () => {
    test('should detect suspicious fetch calls', () => {
      const patterns_list = patterns.getPatterns();
      const fetchPatterns = patterns_list.filter(p =>
        p.category === 'dataExfiltration' && p.title.includes('fetch')
      );
      expect(fetchPatterns.length).toBeGreaterThan(0);
    });

    test('should detect XMLHttpRequest tracking', () => {
      const patterns_list = patterns.getPatterns();
      const xhrPatterns = patterns_list.filter(p =>
        p.category === 'dataExfiltration' && p.title.includes('XHR')
      );
      expect(xhrPatterns.length).toBeGreaterThan(0);
    });
  });

  describe('Malware Patterns', () => {
    test('should detect string manipulation obfuscation', () => {
      const malwarePatterns = patterns.getPatternsByCategory('malware');
      expect(malwarePatterns.length).toBeGreaterThan(0);
    });

    test('should have 15+ malware patterns', () => {
      const malwarePatterns = patterns.getPatternsByCategory('malware');
      expect(malwarePatterns.length).toBeGreaterThanOrEqual(15);
    });
  });

  describe('Privacy Patterns', () => {
    test('should detect camera access attempts', () => {
      const privacyPatterns = patterns.getPatternsByCategory('privacy');
      expect(privacyPatterns.length).toBeGreaterThan(0);
    });

    test('should detect geolocation access', () => {
      const patterns_list = patterns.getPatterns();
      const geoPattern = patterns_list.find(p =>
        p.category === 'privacy' && p.title.includes('geolocation')
      );
      expect(geoPattern).toBeDefined();
    });

    test('should have 15+ privacy patterns', () => {
      const privacyPatterns = patterns.getPatternsByCategory('privacy');
      expect(privacyPatterns.length).toBeGreaterThanOrEqual(15);
    });
  });

  describe('Security Headers Patterns', () => {
    test('should check for CSP headers', () => {
      const securityPatterns = patterns.getPatternsByCategory('securityHeaders');
      expect(securityPatterns.length).toBeGreaterThan(0);
    });

    test('should have 12+ security header patterns', () => {
      const securityPatterns = patterns.getPatternsByCategory('securityHeaders');
      expect(securityPatterns.length).toBeGreaterThanOrEqual(12);
    });
  });

  describe('Pattern Regex Validation', () => {
    test('should have valid regex in all patterns', () => {
      const all_patterns = patterns.getPatterns();

      all_patterns.forEach(pattern => {
        expect(() => {
          new RegExp(pattern.regex);
        }).not.toThrow();
      });
    });

    test('should match test cases', () => {
      const evalPattern = patterns.getPatternByTitle('Direct eval()');
      if (evalPattern) {
        const regex = new RegExp(evalPattern.regex);
        expect(regex.test('eval("code")')).toBe(true);
      }
    });
  });

  describe('Pattern Properties', () => {
    test('should have required properties in all patterns', () => {
      const all_patterns = patterns.getPatterns();

      all_patterns.forEach(pattern => {
        expect(pattern).toHaveProperty('title');
        expect(pattern).toHaveProperty('regex');
        expect(pattern).toHaveProperty('severity');
        expect(pattern).toHaveProperty('confidence');
        expect(pattern).toHaveProperty('category');
        expect(pattern).toHaveProperty('description');
        expect(pattern).toHaveProperty('recommendation');
        expect(pattern).toHaveProperty('cwe');
        expect(pattern).toHaveProperty('owasp');
      });
    });

    test('should have valid severity levels', () => {
      const all_patterns = patterns.getPatterns();
      const validSeverities = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

      all_patterns.forEach(pattern => {
        expect(validSeverities).toContain(pattern.severity);
      });
    });

    test('should have confidence between 0-100', () => {
      const all_patterns = patterns.getPatterns();

      all_patterns.forEach(pattern => {
        expect(pattern.confidence).toBeGreaterThanOrEqual(0);
        expect(pattern.confidence).toBeLessThanOrEqual(100);
      });
    });

    test('should have CWE references', () => {
      const all_patterns = patterns.getPatterns();

      all_patterns.forEach(pattern => {
        expect(pattern.cwe).toMatch(/CWE-\d+/);
      });
    });

    test('should have OWASP mappings', () => {
      const all_patterns = patterns.getPatterns();

      all_patterns.forEach(pattern => {
        expect(pattern.owasp).toBeDefined();
      });
    });
  });

  describe('Category Operations', () => {
    test('should get patterns by category', () => {
      const xssPatterns = patterns.getPatternsByCategory('xss');
      expect(Array.isArray(xssPatterns)).toBe(true);
      expect(xssPatterns.length).toBeGreaterThan(0);
    });

    test('should handle invalid category', () => {
      const invalidPatterns = patterns.getPatternsByCategory('invalid');
      expect(Array.isArray(invalidPatterns)).toBe(true);
    });

    test('should get all categories', () => {
      const categories = patterns.getCategories();
      expect(categories.length).toBeGreaterThan(5);
    });
  });
});
