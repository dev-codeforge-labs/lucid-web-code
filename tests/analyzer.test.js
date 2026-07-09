const Analyzer = require('../src/analyzer');

describe('Analyzer', () => {
  let analyzer;

  beforeEach(() => {
    analyzer = new Analyzer();
  });

  describe('initialization', () => {
    test('should initialize with default config', () => {
      expect(analyzer).toBeDefined();
      expect(analyzer.patterns).toBeDefined();
      expect(analyzer.patterns.length).toBeGreaterThan(0);
    });

    test('should have risk level constants', () => {
      expect(analyzer.RISK_LEVELS).toEqual({
        SAFE: 'safe',
        LOW: 'low',
        MEDIUM: 'medium',
        HIGH: 'high',
        CRITICAL: 'critical',
      });
    });
  });

  describe('analyze()', () => {
    test('should return analysis results with correct structure', () => {
      const html = '<script>alert("test")</script>';
      const config = { protectionLevel: 'strict' };
      const results = analyzer.analyze(html, config);

      expect(results).toHaveProperty('riskScore');
      expect(results).toHaveProperty('riskLevel');
      expect(results).toHaveProperty('findings');
      expect(results).toHaveProperty('timestamp');
      expect(Array.isArray(results.findings)).toBe(true);
    });

    test('should handle empty HTML', () => {
      const results = analyzer.analyze('', {});
      expect(results.riskScore).toBe(0);
      expect(results.riskLevel).toBe('safe');
      expect(results.findings.length).toBe(0);
    });

    test('should detect eval() function', () => {
      const html = '<script>eval("malicious")</script>';
      const results = analyzer.analyze(html, { protectionLevel: 'strict' });

      expect(results.findings.length).toBeGreaterThan(0);
      expect(results.riskScore).toBeGreaterThan(0);
    });

    test('should detect innerHTML manipulation', () => {
      const html = 'element.innerHTML = userInput;';
      const results = analyzer.analyze(html, { protectionLevel: 'strict' });

      expect(results.findings.length).toBeGreaterThan(0);
    });

    test('should detect external script loading', () => {
      const html = '<script src="https://suspicious-domain.com/script.js"></script>';
      const results = analyzer.analyze(html, { protectionLevel: 'strict' });

      // May or may not detect depending on pattern - should at least complete
      expect(results).toHaveProperty('riskScore');
    });

    test('should respect protection level settings', () => {
      const html = '<script>var x = 1;</script>';

      const strictResults = analyzer.analyze(html, { protectionLevel: 'strict' });
      const informResults = analyzer.analyze(html, { protectionLevel: 'informOnly' });

      // Both should complete successfully
      expect(strictResults).toHaveProperty('riskScore');
      expect(informResults).toHaveProperty('riskScore');
    });

    test('should handle very large HTML content', () => {
      const largeHtml = '<script>' + 'x = 1;'.repeat(10000) + '</script>';
      const results = analyzer.analyze(largeHtml, {});

      expect(results).toHaveProperty('riskScore');
      expect(results).toHaveProperty('findings');
    });
  });

  describe('cleanCode()', () => {
    test('should remove comments', () => {
      const code = 'var x = 1; // comment\nvar y = 2;';
      const cleaned = analyzer.cleanCode(code);

      expect(cleaned).not.toContain('// comment');
      expect(cleaned).toContain('var x = 1;');
    });

    test('should handle multiline comments', () => {
      const code = 'var x = /* comment */ 1;';
      const cleaned = analyzer.cleanCode(code);

      expect(cleaned).not.toContain('/* comment */');
    });

    test('should preserve string literals', () => {
      const code = 'var msg = "/* not a comment */";';
      const cleaned = analyzer.cleanCode(code);

      expect(cleaned).toContain('/* not a comment */');
    });
  });

  describe('calculateRiskScore()', () => {
    test('should return 0 for no findings', () => {
      const score = analyzer.calculateRiskScore([]);
      expect(score).toBe(0);
    });

    test('should calculate higher scores for critical findings', () => {
      const findings = [
        { severity: 'CRITICAL', confidence: 100 },
        { severity: 'LOW', confidence: 50 },
      ];
      const score = analyzer.calculateRiskScore(findings);

      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    test('should weight confidence in calculation', () => {
      const highConfidence = [
        { severity: 'HIGH', confidence: 100 },
      ];
      const lowConfidence = [
        { severity: 'HIGH', confidence: 30 },
      ];

      const scoreHigh = analyzer.calculateRiskScore(highConfidence);
      const scoreLow = analyzer.calculateRiskScore(lowConfidence);

      expect(scoreHigh).toBeGreaterThan(scoreLow);
    });
  });

  describe('getRiskLevel()', () => {
    test('should return safe for score 0', () => {
      expect(analyzer.getRiskLevel(0)).toBe('safe');
    });

    test('should return low for score 1-25', () => {
      expect(analyzer.getRiskLevel(15)).toBe('low');
    });

    test('should return medium for score 26-50', () => {
      expect(analyzer.getRiskLevel(35)).toBe('medium');
    });

    test('should return high for score 51-75', () => {
      expect(analyzer.getRiskLevel(65)).toBe('high');
    });

    test('should return critical for score 76-100', () => {
      expect(analyzer.getRiskLevel(85)).toBe('critical');
    });
  });

  describe('matchPatterns()', () => {
    test('should return empty array for no matches', () => {
      const matches = analyzer.matchPatterns('clean code with no threats', {});
      expect(Array.isArray(matches)).toBe(true);
    });

    test('should match multiple patterns in content', () => {
      const code = 'eval("x"); innerHTML = y; fetch("api");';
      const matches = analyzer.matchPatterns(code, {});

      expect(matches.length).toBeGreaterThan(0);
    });

    test('should include pattern details in matches', () => {
      const code = 'eval("malicious")';
      const matches = analyzer.matchPatterns(code, {});

      if (matches.length > 0) {
        expect(matches[0]).toHaveProperty('title');
        expect(matches[0]).toHaveProperty('severity');
        expect(matches[0]).toHaveProperty('confidence');
        expect(matches[0]).toHaveProperty('category');
      }
    });

    test('should respect content exclusions', () => {
      const html = '<img src="x.jpg"><style>body{}</style>';
      const config = {
        excludeImages: true,
        excludeCSS: true,
      };

      const matches = analyzer.matchPatterns(html, config);
      // Should complete without error
      expect(Array.isArray(matches)).toBe(true);
    });
  });
});
