// Main analyzer logic - coordinates pattern matching and risk scoring

class SecurityAnalyzer {
  constructor(patterns) {
    this.patterns = patterns;
  }

  // Clean code to reduce false positives
  cleanCode(code) {
    if (!code) return '';

    // Remove HTML comments
    code = code.replace(/<!--[\s\S]*?-->/g, ' ');

    // Remove JS single-line comments
    code = code.replace(/\/\/.*$/gm, ' ');

    // Remove JS multi-line comments
    code = code.replace(/\/\*[\s\S]*?\*\//g, ' ');

    // Remove string content (preserve structure)
    code = code.replace(/"(?:\\.|[^"\\])*"/g, '""');
    code = code.replace(/'(?:\\.|[^'\\])*'/g, "''");
    code = code.replace(/`(?:\\.|[^`\\])*`/g, '``');

    return code;
  }

  // Extract all script content from HTML
  extractScripts(html) {
    const scripts = [];
    const scriptRegex = /<script[^>]*>[\s\S]*?<\/script>/gi;
    let match;

    while ((match = scriptRegex.exec(html)) !== null) {
      const content = match[0].replace(/<\/?script[^>]*>/gi, '');
      if (content.trim()) {
        scripts.push({
          source: 'inline',
          content: content,
        });
      }
    }

    // Extract external script references
    const srcRegex = /<script[^>]+src=["']([^"']+)["'][^>]*>/gi;
    while ((match = srcRegex.exec(html)) !== null) {
      scripts.push({
        source: 'external',
        url: match[1],
      });
    }

    return scripts;
  }

  // Match patterns against code
  matchPatterns(code, category = null) {
    const findings = [];
    const patterns = category ? this.patterns[category] : this.patterns;

    for (const [patternKey, pattern] of Object.entries(patterns)) {
      if (typeof pattern !== 'object' || !pattern.regex) continue;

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
          matchedText: match[0],
          position: match.index,
        });
      }
    }

    return findings;
  }

  // Calculate overall risk score
  calculateRiskScore(findings) {
    if (findings.length === 0) {
      return 0;
    }

    let riskScore = 0;
    let totalConfidence = 0;

    findings.forEach((finding) => {
      // Add points by severity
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

    // Adjust by average confidence
    const avgConfidence = totalConfidence / findings.length;
    riskScore = Math.round((riskScore * avgConfidence) / 100);

    // Cap at 100
    return Math.min(100, riskScore);
  }

  // Get risk level based on score
  getRiskLevel(score) {
    const levels = {
      SAFE: { min: 0, max: 20, label: 'safe', color: '#4ade80' },
      LOW: { min: 21, max: 40, label: 'low', color: '#facc15' },
      MEDIUM: { min: 41, max: 60, label: 'medium', color: '#fb923c' },
      HIGH: { min: 61, max: 80, label: 'high', color: '#f87171' },
      CRITICAL: { min: 81, max: 100, label: 'critical', color: '#dc2626' },
    };

    for (const [key, level] of Object.entries(levels)) {
      if (score >= level.min && score <= level.max) {
        return { key, ...level };
      }
    }

    return levels.CRITICAL;
  }

  // Main analysis function
  analyze(html, config = {}) {
    const results = {
      riskScore: 0,
      riskLevel: null,
      findings: [],
      scripts: [],
      analysis: {
        timestamp: Date.now(),
        htmlSize: html ? html.length : 0,
        scriptCount: 0,
      },
    };

    if (!html || html.length === 0) {
      return results;
    }

    // Extract scripts
    results.scripts = this.extractScripts(html);
    results.analysis.scriptCount = results.scripts.length;

    // Combine all content to analyze
    let contentToAnalyze = html;
    results.scripts.forEach((script) => {
      if (script.content) {
        contentToAnalyze += ' ' + script.content;
      }
    });

    // Check for exclusions
    if (config.exclusions && config.exclusions.minifiedCode) {
      // Skip very minified code
      const lines = contentToAnalyze.split('\n');
      contentToAnalyze = lines
        .filter((line) => line.length < 500)
        .join('\n');
    }

    // Clean code
    const cleanedCode = this.cleanCode(contentToAnalyze);

    // Find all patterns
    const allFindings = this.matchPatterns(cleanedCode);

    // Remove duplicates (same finding type at different locations)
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

    // Limit findings display
    results.findings = uniqueFindings.slice(0, 50);
    results.analysis.findingsCount = uniqueFindings.length;

    // Calculate risk score
    results.riskScore = this.calculateRiskScore(uniqueFindings);
    results.riskLevel = this.getRiskLevel(results.riskScore);

    return results;
  }
}

// Export for Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SecurityAnalyzer;
}
