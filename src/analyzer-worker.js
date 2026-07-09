// Web Worker for heavy pattern matching analysis
// Runs in separate thread to avoid blocking main UI

// Simplified patterns for worker (avoid circular dependencies)
// In production, this would be injected
let analyzer = null;

// Listen for analysis requests
self.onmessage = async (event) => {
  const { html, scripts, userConfig, patterns } = event.data;

  try {
    // Initialize analyzer if needed
    if (!analyzer) {
      analyzer = new WorkerAnalyzer(patterns);
    }

    // Perform analysis
    const results = analyzer.analyze(html, scripts, userConfig);

    // Send results back to main thread
    self.postMessage({
      success: true,
      results: results,
    });
  } catch (error) {
    self.postMessage({
      success: false,
      error: error.message,
    });
  }
};

// Worker-compatible analyzer
class WorkerAnalyzer {
  constructor(patterns) {
    this.patterns = patterns;
  }

  cleanCode(code) {
    if (!code) return '';
    code = code.replace(/<!--[\s\S]*?-->/g, ' ');
    code = code.replace(/\/\/.*$/gm, ' ');
    code = code.replace(/\/\*[\s\S]*?\*\//g, ' ');
    code = code.replace(/"(?:\\.|[^"\\])*"/g, '""');
    code = code.replace(/'(?:\\.|[^'\\])*'/g, "''");
    code = code.replace(/`(?:\\.|[^`\\])*`/g, '``');
    return code;
  }

  matchPatterns(code) {
    const findings = [];

    for (const category in this.patterns) {
      const categoryPatterns = this.patterns[category];

      for (const patternKey in categoryPatterns) {
        const pattern = categoryPatterns[patternKey];

        if (!pattern || !pattern.regex) continue;

        try {
          const regex = new RegExp(pattern.regex);
          let match;

          while ((match = regex.exec(code)) !== null) {
            findings.push({
              patternId: patternKey,
              title: pattern.title || patternKey,
              description: pattern.description || '',
              severity: pattern.severity,
              confidence: pattern.confidence,
              category: pattern.category,
              recommendation: pattern.recommendation || '',
              cwe: pattern.cwe || '',
              owasp: pattern.owasp || '',
              matchedText: match[0].substring(0, 50),
              position: match.index,
            });
          }
        } catch (e) {
          console.error(`Error in pattern ${patternKey}:`, e);
        }
      }
    }

    return findings;
  }

  calculateRiskScore(findings) {
    if (findings.length === 0) {
      return 0;
    }

    let riskScore = 0;
    let totalConfidence = 0;

    findings.forEach((finding) => {
      const severityPoints = {
        CRITICAL: 30,
        HIGH: 15,
        MEDIUM: 5,
        LOW: 1,
      };

      const points = severityPoints[finding.severity] || 1;
      riskScore += points;
      totalConfidence += finding.confidence;
    });

    const avgConfidence = totalConfidence / findings.length;
    riskScore = Math.round((riskScore * avgConfidence) / 100);

    return Math.min(100, riskScore);
  }

  getRiskLevel(score) {
    if (score <= 20) return { label: 'safe', color: '#4ade80' };
    if (score <= 40) return { label: 'low', color: '#facc15' };
    if (score <= 60) return { label: 'medium', color: '#fb923c' };
    if (score <= 80) return { label: 'high', color: '#f87171' };
    return { label: 'critical', color: '#dc2626' };
  }

  analyze(html, scripts, config) {
    const results = {
      riskScore: 0,
      riskLevel: null,
      findings: [],
      scripts: scripts || [],
      analysis: {
        timestamp: Date.now(),
        htmlSize: html ? html.length : 0,
        scriptCount: scripts ? scripts.length : 0,
      },
    };

    if (!html || html.length === 0) {
      return results;
    }

    // Combine content
    let contentToAnalyze = html;
    if (scripts && Array.isArray(scripts)) {
      scripts.forEach((script) => {
        if (script.content) {
          contentToAnalyze += ' ' + script.content;
        }
      });
    }

    // Clean code
    const cleanedCode = this.cleanCode(contentToAnalyze);

    // Find patterns
    const allFindings = this.matchPatterns(cleanedCode);

    // Remove duplicates
    const uniqueFindings = [];
    const seenPatterns = new Set();

    allFindings.forEach((finding) => {
      const key = `${finding.patternId}_${finding.severity}`;
      if (!seenPatterns.has(key)) {
        uniqueFindings.push(finding);
        seenPatterns.add(key);
      }
    });

    // Sort by severity
    const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    uniqueFindings.sort(
      (a, b) => severityOrder[a.severity] - severityOrder[b.severity],
    );

    results.findings = uniqueFindings.slice(0, 50);
    results.analysis.findingsCount = uniqueFindings.length;

    // Calculate risk score
    results.riskScore = this.calculateRiskScore(uniqueFindings);
    results.riskLevel = this.getRiskLevel(results.riskScore);

    return results;
  }
}
