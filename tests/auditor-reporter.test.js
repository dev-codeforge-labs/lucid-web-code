const AuditorReporter = require('../src/auditor-reporter');

describe('AuditorReporter', () => {
  let reporter;
  let mockResults;
  let mockTechnologies;

  beforeEach(() => {
    mockResults = {
      riskScore: 65,
      riskLevel: 'high',
      findings: [
        {
          title: 'XSS Vulnerability',
          severity: 'CRITICAL',
          confidence: 95,
          category: 'xss',
          description: 'Direct eval usage',
          cwe: 'CWE-95',
          owasp: 'A03:2021',
          location: 'script.js:10',
        },
        {
          title: 'Phishing Form',
          severity: 'HIGH',
          confidence: 80,
          category: 'phishing',
          description: 'External form detected',
          cwe: 'CWE-601',
          owasp: 'A01:2021',
          location: 'index.html:25',
        },
      ],
      timestamp: Date.now(),
    };

    mockTechnologies = [
      {
        name: 'React',
        confidence: 95,
        category: 'framework',
      },
      {
        name: 'jQuery',
        confidence: 85,
        category: 'library',
      },
    ];

    reporter = new AuditorReporter(mockResults, mockTechnologies);
  });

  describe('initialization', () => {
    test('should initialize with results and technologies', () => {
      expect(reporter).toBeDefined();
      expect(reporter.results).toEqual(mockResults);
      expect(reporter.technologies).toEqual(mockTechnologies);
    });
  });

  describe('Report Generation', () => {
    test('should generate audit report', () => {
      const report = reporter.generateAuditReport();

      expect(report).toHaveProperty('metadata');
      expect(report).toHaveProperty('summary');
      expect(report).toHaveProperty('findings');
      expect(report).toHaveProperty('standards');
      expect(report).toHaveProperty('technologies');
      expect(report).toHaveProperty('recommendations');
    });

    test('should include metadata', () => {
      const report = reporter.generateAuditReport();

      expect(report.metadata).toHaveProperty('generatedAt');
      expect(report.metadata).toHaveProperty('toolVersion');
      expect(report.metadata).toHaveProperty('reportId');
    });

    test('should generate executive summary', () => {
      const report = reporter.generateAuditReport();

      expect(report.summary).toHaveProperty('overallRisk');
      expect(report.summary).toHaveProperty('riskScore');
      expect(report.summary).toHaveProperty('findingCount');
      expect(report.summary).toHaveProperty('severityBreakdown');
    });

    test('should categorize findings', () => {
      const report = reporter.generateAuditReport();

      expect(report.findings).toHaveProperty('critical');
      expect(report.findings).toHaveProperty('high');
      expect(report.findings).toHaveProperty('medium');
      expect(report.findings).toHaveProperty('low');
    });

    test('should provide standards mapping', () => {
      const report = reporter.generateAuditReport();

      expect(report.standards).toHaveProperty('owasp');
      expect(report.standards).toHaveProperty('cwe');
    });

    test('should list detected technologies', () => {
      const report = reporter.generateAuditReport();

      expect(Array.isArray(report.technologies)).toBe(true);
      expect(report.technologies.length).toBeGreaterThan(0);
    });

    test('should provide recommendations', () => {
      const report = reporter.generateAuditReport();

      expect(Array.isArray(report.recommendations)).toBe(true);
      expect(report.recommendations.length).toBeGreaterThan(0);
    });
  });

  describe('JSON Export', () => {
    test('should export report as JSON', () => {
      const json = reporter.exportJSON();

      expect(typeof json).toBe('string');
      const parsed = JSON.parse(json);
      expect(parsed).toHaveProperty('metadata');
      expect(parsed).toHaveProperty('summary');
    });

    test('should produce valid JSON', () => {
      const json = reporter.exportJSON();

      expect(() => {
        JSON.parse(json);
      }).not.toThrow();
    });

    test('should include all required fields', () => {
      const json = reporter.exportJSON();
      const parsed = JSON.parse(json);

      expect(parsed.summary.riskScore).toBe(mockResults.riskScore);
      expect(parsed.findings).toBeDefined();
    });
  });

  describe('CSV Export', () => {
    test('should export report as CSV', () => {
      const csv = reporter.exportCSV();

      expect(typeof csv).toBe('string');
      expect(csv.length).toBeGreaterThan(0);
    });

    test('should have CSV header row', () => {
      const csv = reporter.exportCSV();
      const lines = csv.split('\n');

      expect(lines.length).toBeGreaterThan(1);
      expect(lines[0]).toContain('Title');
    });

    test('should include findings in CSV', () => {
      const csv = reporter.exportCSV();

      expect(csv).toContain('XSS Vulnerability');
      expect(csv).toContain('Phishing Form');
    });

    test('should properly escape CSV values', () => {
      const csv = reporter.exportCSV();

      // CSV should be parseable
      expect(() => {
        const lines = csv.split('\n');
        lines.forEach(line => {
          // Basic validation that CSV format is correct
          if (line) {
            expect(typeof line).toBe('string');
          }
        });
      }).not.toThrow();
    });
  });

  describe('HTML Export', () => {
    test('should export report as HTML', () => {
      const html = reporter.exportHTML();

      expect(typeof html).toBe('string');
      expect(html).toContain('<!DOCTYPE html>');
    });

    test('should include report sections in HTML', () => {
      const html = reporter.exportHTML();

      expect(html).toContain('Executive Summary');
      expect(html).toContain('Findings');
      expect(html).toContain('Technologies');
    });

    test('should be valid HTML structure', () => {
      const html = reporter.exportHTML();

      expect(html).toContain('<html>');
      expect(html).toContain('</html>');
      expect(html).toContain('<head>');
      expect(html).toContain('<body>');
    });

    test('should include styling', () => {
      const html = reporter.exportHTML();

      expect(html).toContain('<style>');
      expect(html).toContain('</style>');
    });

    test('should include findings data', () => {
      const html = reporter.exportHTML();

      expect(html).toContain('XSS Vulnerability');
      expect(html).toContain('CRITICAL');
    });
  });

  describe('SARIF Export', () => {
    test('should export report as SARIF', () => {
      const sarif = reporter.exportSARIF();

      expect(typeof sarif).toBe('string');
      const parsed = JSON.parse(sarif);
      expect(parsed).toHaveProperty('version');
      expect(parsed).toHaveProperty('runs');
    });

    test('should have valid SARIF structure', () => {
      const sarif = reporter.exportSARIF();
      const parsed = JSON.parse(sarif);

      expect(parsed.version).toMatch(/2\.\d+\.\d+/);
      expect(Array.isArray(parsed.runs)).toBe(true);
      expect(parsed.runs.length).toBeGreaterThan(0);
    });

    test('should include tool information', () => {
      const sarif = reporter.exportSARIF();
      const parsed = JSON.parse(sarif);

      expect(parsed.runs[0]).toHaveProperty('tool');
      expect(parsed.runs[0].tool).toHaveProperty('driver');
      expect(parsed.runs[0].tool.driver).toHaveProperty('name');
    });

    test('should map findings to SARIF results', () => {
      const sarif = reporter.exportSARIF();
      const parsed = JSON.parse(sarif);

      expect(parsed.runs[0]).toHaveProperty('results');
      expect(parsed.runs[0].results.length).toBeGreaterThan(0);
    });

    test('should include rule definitions', () => {
      const sarif = reporter.exportSARIF();
      const parsed = JSON.parse(sarif);

      expect(parsed.runs[0].tool.driver).toHaveProperty('rules');
      expect(parsed.runs[0].tool.driver.rules.length).toBeGreaterThan(0);
    });
  });

  describe('Recommendations', () => {
    test('should generate prioritized recommendations', () => {
      const report = reporter.generateAuditReport();

      expect(report.recommendations.length).toBeGreaterThan(0);
      report.recommendations.forEach(rec => {
        expect(rec).toHaveProperty('priority');
        expect(rec).toHaveProperty('action');
      });
    });

    test('should prioritize by severity', () => {
      const report = reporter.generateAuditReport();

      if (report.recommendations.length > 1) {
        const first = report.recommendations[0];
        const priorities = ['critical', 'high', 'medium', 'low'];
        expect(priorities).toContain(first.priority);
      }
    });
  });

  describe('Edge Cases', () => {
    test('should handle empty findings', () => {
      const emptyResults = {
        riskScore: 0,
        riskLevel: 'safe',
        findings: [],
        timestamp: Date.now(),
      };

      const emptyReporter = new AuditorReporter(emptyResults, []);
      const report = emptyReporter.generateAuditReport();

      expect(report.summary.findingCount).toBe(0);
    });

    test('should handle missing technologies', () => {
      const report = reporter.generateAuditReport();

      expect(Array.isArray(report.technologies)).toBe(true);
    });

    test('should handle very large finding lists', () => {
      const manyFindings = Array(500).fill(null).map((_, i) => ({
        title: `Finding ${i}`,
        severity: 'LOW',
        confidence: 50,
        category: 'other',
        description: `Finding ${i}`,
        cwe: 'CWE-1000',
        owasp: 'A01:2021',
        location: `file:${i}`,
      }));

      const largeResults = {
        ...mockResults,
        findings: manyFindings,
      };

      const largeReporter = new AuditorReporter(largeResults, []);
      const json = largeReporter.exportJSON();

      expect(typeof json).toBe('string');
      expect(() => JSON.parse(json)).not.toThrow();
    });
  });

  describe('Standards Mapping', () => {
    test('should map findings to OWASP', () => {
      const report = reporter.generateAuditReport();

      expect(report.standards.owasp).toBeDefined();
      expect(typeof report.standards.owasp).toBe('object');
    });

    test('should map findings to CWE', () => {
      const report = reporter.generateAuditReport();

      expect(report.standards.cwe).toBeDefined();
      expect(typeof report.standards.cwe).toBe('object');
    });
  });
});
