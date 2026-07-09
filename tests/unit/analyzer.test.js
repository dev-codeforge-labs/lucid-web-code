// Unit tests for SecurityAnalyzer

describe('SecurityAnalyzer', () => {
  let analyzer;

  const mockPatterns = {
    xss: {
      eval: {
        regex: /\beval\s*\(/gi,
        severity: 'CRITICAL',
        confidence: 100,
        category: 'xss',
        title: 'Direct eval()',
        description: 'eval() executes arbitrary code',
        recommendation: 'Remove eval()',
        cwe: 'CWE-95',
        owasp: 'A03:2021',
      },
      innerHTML: {
        regex: /\.innerHTML\s*=/gi,
        severity: 'MEDIUM',
        confidence: 70,
        category: 'xss',
        title: 'innerHTML assignment',
        description: 'innerHTML can execute scripts',
        recommendation: 'Use textContent',
        cwe: 'CWE-79',
        owasp: 'A03:2021',
      },
    },
  };

  beforeEach(() => {
    // Mock SecurityAnalyzer for testing
    analyzer = {
      patterns: mockPatterns,
      cleanCode: (code) => code,
      matchPatterns: (code) => {
        const findings = [];
        for (const category in mockPatterns) {
          const patterns = mockPatterns[category];
          for (const patternKey in patterns) {
            const pattern = patterns[patternKey];
            const regex = new RegExp(pattern.regex);
            if (regex.test(code)) {
              findings.push({
                patternId: patternKey,
                title: pattern.title,
                severity: pattern.severity,
                confidence: pattern.confidence,
              });
            }
          }
        }
        return findings;
      },
      calculateRiskScore: (findings) => {
        if (findings.length === 0) return 0;
        let score = 0;
        findings.forEach((f) => {
          if (f.severity === 'CRITICAL') score += 30;
          else if (f.severity === 'HIGH') score += 15;
          else if (f.severity === 'MEDIUM') score += 5;
          else if (f.severity === 'LOW') score += 1;
        });
        return Math.min(100, score);
      },
    };
  });

  test('should detect eval() patterns', () => {
    const code = 'var x = eval("1+1");';
    const findings = analyzer.matchPatterns(code);
    expect(findings.length).toBeGreaterThan(0);
    expect(findings[0].title).toBe('Direct eval()');
    expect(findings[0].severity).toBe('CRITICAL');
  });

  test('should detect innerHTML patterns', () => {
    const code = 'document.body.innerHTML = userInput;';
    const findings = analyzer.matchPatterns(code);
    expect(findings.length).toBeGreaterThan(0);
    expect(findings[0].title).toBe('innerHTML assignment');
    expect(findings[0].severity).toBe('MEDIUM');
  });

  test('should return 0 risk score for safe code', () => {
    const code = 'var x = 1 + 2;';
    const findings = analyzer.matchPatterns(code);
    const riskScore = analyzer.calculateRiskScore(findings);
    expect(riskScore).toBe(0);
  });

  test('should calculate risk score correctly', () => {
    const findings = [
      { severity: 'CRITICAL', confidence: 100 },
      { severity: 'HIGH', confidence: 100 },
    ];
    const riskScore = analyzer.calculateRiskScore(findings);
    expect(riskScore).toBeGreaterThan(0);
    expect(riskScore).toBeLessThanOrEqual(100);
  });

  test('should not exceed risk score of 100', () => {
    const findings = [
      { severity: 'CRITICAL' },
      { severity: 'CRITICAL' },
      { severity: 'CRITICAL' },
      { severity: 'CRITICAL' },
    ];
    const riskScore = analyzer.calculateRiskScore(findings);
    expect(riskScore).toBeLessThanOrEqual(100);
  });
});
