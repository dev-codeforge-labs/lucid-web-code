// Auditor Mode - Professional Report Generation
// Generates security audit reports in multiple formats

class AuditorReporter {
  constructor(analysis, technologies) {
    this.analysis = analysis;
    this.technologies = technologies;
    this.timestamp = new Date().toISOString();
  }

  generateAuditReport() {
    return {
      metadata: this.getMetadata(),
      summary: this.getSummary(),
      findings: this.categorizeFindings(),
      owasp_mapping: this.mapToOWASP(),
      cwe_mapping: this.mapToCWE(),
      technologies: this.technologies,
      recommendations: this.generateRecommendations(),
      riskAssessment: this.getRiskAssessment(),
    };
  }

  getMetadata() {
    return {
      generated: this.timestamp,
      version: '1.0.0',
      tool: 'LucidWebCode Auditor',
      url: this.analysis.url,
      domain: this.analysis.domain,
    };
  }

  getSummary() {
    const findings = this.analysis.findings || [];
    const severityCounts = {
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };

    findings.forEach((f) => {
      if (severityCounts.hasOwnProperty(f.severity)) {
        severityCounts[f.severity]++;
      }
    });

    return {
      overall_risk_score: this.analysis.riskScore || 0,
      risk_level: this.analysis.riskLevel?.label || 'unknown',
      total_findings: findings.length,
      severity_breakdown: severityCounts,
      analysis_date: this.timestamp,
    };
  }

  categorizeFindings() {
    const findings = this.analysis.findings || [];
    const categorized = {};

    findings.forEach((finding) => {
      const cat = finding.category || 'uncategorized';
      if (!categorized[cat]) {
        categorized[cat] = [];
      }
      categorized[cat].push({
        title: finding.title,
        severity: finding.severity,
        confidence: finding.confidence,
        description: finding.description,
        recommendation: finding.recommendation,
        cwe: finding.cwe,
        owasp: finding.owasp,
      });
    });

    return categorized;
  }

  mapToOWASP() {
    const owaspMap = {};
    const findings = this.analysis.findings || [];

    findings.forEach((f) => {
      if (f.owasp) {
        if (!owaspMap[f.owasp]) {
          owaspMap[f.owasp] = [];
        }
        owaspMap[f.owasp].push(f.title);
      }
    });

    return owaspMap;
  }

  mapToCWE() {
    const cweMap = {};
    const findings = this.analysis.findings || [];

    findings.forEach((f) => {
      if (f.cwe) {
        if (!cweMap[f.cwe]) {
          cweMap[f.cwe] = [];
        }
        cweMap[f.cwe].push(f.title);
      }
    });

    return cweMap;
  }

  generateRecommendations() {
    const findings = this.analysis.findings || [];
    const recommendations = [];
    const seen = new Set();

    findings.forEach((f) => {
      if (f.recommendation && !seen.has(f.recommendation)) {
        recommendations.push({
          issue: f.title,
          severity: f.severity,
          recommendation: f.recommendation,
        });
        seen.add(f.recommendation);
      }
    });

    return recommendations.sort((a, b) => {
      const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }

  getRiskAssessment() {
    const score = this.analysis.riskScore || 0;
    const findings = this.analysis.findings || [];

    return {
      score: score,
      level: this.analysis.riskLevel?.label || 'unknown',
      finding_count: findings.length,
      critical_issues: findings.filter((f) => f.severity === 'CRITICAL').length,
      high_issues: findings.filter((f) => f.severity === 'HIGH').length,
      assessment: this.getAssessmentText(score),
      priority_actions: this.getPriorityActions(),
    };
  }

  getAssessmentText(score) {
    if (score >= 81) return 'Critical vulnerabilities detected. Immediate action required.';
    if (score >= 61) return 'Significant security issues found. Priority remediation needed.';
    if (score >= 41) return 'Moderate security concerns. Plan remediation activities.';
    if (score >= 21) return 'Minor security issues detected. Review and address when possible.';
    return 'No significant security issues detected.';
  }

  getPriorityActions() {
    const findings = this.analysis.findings || [];
    const critical = findings.filter((f) => f.severity === 'CRITICAL');

    return critical.slice(0, 5).map((f) => ({
      priority: 1,
      issue: f.title,
      action: f.recommendation,
    }));
  }

  exportJSON() {
    return JSON.stringify(this.generateAuditReport(), null, 2);
  }

  exportCSV() {
    const findings = this.analysis.findings || [];
    let csv = 'Title,Severity,Confidence,Category,Description,Recommendation,CWE,OWASP\n';

    findings.forEach((f) => {
      csv += [
        this.escapeCSV(f.title),
        f.severity,
        f.confidence,
        f.category,
        this.escapeCSV(f.description),
        this.escapeCSV(f.recommendation),
        f.cwe,
        f.owasp,
      ]
        .map((v) => `"${v || ''}"`)
        .join(',');
      csv += '\n';
    });

    return csv;
  }

  exportHTML() {
    const report = this.generateAuditReport();

    return `
<!DOCTYPE html>
<html>
<head>
  <title>Security Audit Report</title>
  <style>
    body { font-family: Arial; margin: 20px; color: #333; }
    .header { background: #1e1e1e; color: white; padding: 20px; }
    .section { margin: 20px 0; padding: 15px; border: 1px solid #ddd; }
    .critical { color: #dc2626; font-weight: bold; }
    .high { color: #f87171; font-weight: bold; }
    .medium { color: #fb923c; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px; text-align: left; border: 1px solid #ddd; }
    th { background: #f5f5f5; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Security Audit Report</h1>
    <p>Generated: ${report.metadata.generated}</p>
    <p>URL: ${report.metadata.url}</p>
  </div>

  <div class="section">
    <h2>Summary</h2>
    <p>Overall Risk Score: <strong>${report.summary.overall_risk_score}/100</strong></p>
    <p>Risk Level: <strong>${report.summary.risk_level}</strong></p>
    <p>Total Findings: <strong>${report.summary.total_findings}</strong></p>
    <ul>
      <li class="critical">Critical: ${report.summary.severity_breakdown.CRITICAL}</li>
      <li class="high">High: ${report.summary.severity_breakdown.HIGH}</li>
      <li class="medium">Medium: ${report.summary.severity_breakdown.MEDIUM}</li>
      <li>Low: ${report.summary.severity_breakdown.LOW}</li>
    </ul>
  </div>

  <div class="section">
    <h2>Risk Assessment</h2>
    <p>${report.riskAssessment.assessment}</p>
    <h3>Priority Actions</h3>
    <ol>
      ${report.riskAssessment.priority_actions.map((a) => `<li>${a.issue}: ${a.action}</li>`).join('')}
    </ol>
  </div>

  <div class="section">
    <h2>Findings by Category</h2>
    ${Object.entries(report.findings)
      .map(
        ([cat, findings]) => `
      <h3>${cat}</h3>
      <table>
        <tr><th>Title</th><th>Severity</th><th>Confidence</th><th>Recommendation</th></tr>
        ${findings
          .map(
            (f) => `
          <tr>
            <td>${f.title}</td>
            <td class="${f.severity.toLowerCase()}">${f.severity}</td>
            <td>${f.confidence}%</td>
            <td>${f.recommendation}</td>
          </tr>
        `,
          )
          .join('')}
      </table>
    `,
      )
      .join('')}
  </div>

  <div class="section">
    <h2>OWASP Top 10 Mapping</h2>
    <ul>
      ${Object.entries(report.owasp_mapping)
        .map(([owasp, issues]) => `<li>${owasp}: ${issues.length} issue(s)</li>`)
        .join('')}
    </ul>
  </div>

  <div class="section">
    <h2>Technologies Detected</h2>
    ${Object.entries(report.technologies)
      .map(
        ([cat, techs]) =>
          techs.length > 0
            ? `<p><strong>${cat}:</strong> ${techs.map((t) => t.name).join(', ')}</p>`
            : '',
      )
      .join('')}
  </div>

  <footer style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; color: #666;">
    <p>Generated by LucidWebCode Auditor v${report.metadata.version}</p>
    <p>For security questions, contact your security team.</p>
  </footer>
</body>
</html>
`;
  }

  exportSARIF() {
    const findings = this.analysis.findings || [];

    return JSON.stringify(
      {
        version: '2.1.0',
        runs: [
          {
            tool: {
              driver: {
                name: 'LucidWebCode',
                version: '1.0.0',
                informationUri: 'https://lucidwebcode.dev',
              },
            },
            results: findings.map((f, i) => ({
              ruleId: f.patternId || `finding-${i}`,
              level: this.getSARIFLevel(f.severity),
              message: {
                text: `${f.title}: ${f.description}`,
              },
              properties: {
                confidence: f.confidence,
                recommendation: f.recommendation,
                cwe: f.cwe,
                owasp: f.owasp,
              },
            })),
          },
        ],
      },
      null,
      2,
    );
  }

  getSARIFLevel(severity) {
    const levelMap = {
      CRITICAL: 'error',
      HIGH: 'error',
      MEDIUM: 'warning',
      LOW: 'note',
    };
    return levelMap[severity] || 'none';
  }

  escapeCSV(str) {
    if (!str) return '';
    return String(str).replace(/"/g, '""');
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AuditorReporter;
}
