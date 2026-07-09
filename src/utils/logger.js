// Activity logger for debugging and transparency

class ActivityLogger {
  constructor() {
    this.logs = [];
    this.maxLogs = 100;
    this.subscribers = [];
  }

  log(level, category, message, details = {}) {
    const entry = {
      timestamp: new Date().toISOString(),
      timestampMs: Date.now(),
      level,
      category,
      message,
      details,
    };

    this.logs.push(entry);

    // Keep only maxLogs entries in memory
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Notify subscribers (e.g., UI)
    this.notifySubscribers(entry);

    // Also log to console in development
    if (typeof window !== 'undefined' && !window.location.hostname.includes('chrome-extension')) {
      console.log(`[${entry.level}] [${entry.category}] ${message}`, details);
    }
  }

  init(message = 'Starting analysis') {
    this.logs = []; // Clear old logs
    this.log('INIT', 'ANALYSIS', message, { timestamp: Date.now() });
  }

  info(category, message, details) {
    this.log('INFO', category, message, details);
  }

  finding(category, message, details) {
    this.log('FINDING', category, message, details);
  }

  warn(category, message, details) {
    this.log('WARN', category, message, details);
  }

  error(category, message, details) {
    this.log('ERROR', category, message, details);
  }

  done(message = 'Analysis complete') {
    this.log('DONE', 'ANALYSIS', message, { timestamp: Date.now() });
  }

  // Subscribe to log events
  subscribe(callback) {
    this.subscribers.push(callback);
  }

  unsubscribe(callback) {
    this.subscribers = this.subscribers.filter((sub) => sub !== callback);
  }

  notifySubscribers(entry) {
    this.subscribers.forEach((callback) => {
      try {
        callback(entry);
      } catch (e) {
        console.error('Log subscriber error:', e);
      }
    });
  }

  // Get all logs
  getLogs() {
    return [...this.logs];
  }

  // Get logs since timestamp
  getLogsSince(timestampMs) {
    return this.logs.filter((log) => log.timestampMs > timestampMs);
  }

  // Export logs
  exportJSON() {
    return JSON.stringify({
      exported: new Date().toISOString(),
      logs: this.logs,
    }, null, 2);
  }

  exportCSV() {
    let csv = 'Timestamp,Level,Category,Message,Details\n';
    this.logs.forEach((log) => {
      csv += `"${log.timestamp}","${log.level}","${log.category}","${log.message}","${JSON.stringify(
        log.details,
      ).replace(/"/g, '""')}"\n`;
    });
    return csv;
  }

  exportHTML() {
    let html = `
<!DOCTYPE html>
<html>
<head>
  <title>LucidWebCode Analysis Log</title>
  <style>
    body { font-family: monospace; background: #1e1e1e; color: #e0e0e0; padding: 20px; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #333; padding: 8px; text-align: left; }
    th { background: #333; }
    .INIT { background: #2a4a8a; }
    .INFO { background: #1e3a1e; }
    .FINDING { color: #ff6b6b; font-weight: bold; }
    .WARN { color: #ffd93d; }
    .ERROR { color: #ff6b6b; }
    .DONE { color: #51cf66; }
  </style>
</head>
<body>
  <h1>LucidWebCode Analysis Log</h1>
  <p>Exported: ${new Date().toISOString()}</p>
  <table>
    <thead>
      <tr>
        <th>Timestamp</th>
        <th>Level</th>
        <th>Category</th>
        <th>Message</th>
        <th>Details</th>
      </tr>
    </thead>
    <tbody>
`;

    this.logs.forEach((log) => {
      html += `
      <tr class="${log.level}">
        <td>${log.timestamp}</td>
        <td>${log.level}</td>
        <td>${log.category}</td>
        <td>${log.message}</td>
        <td><pre>${JSON.stringify(log.details, null, 2)}</pre></td>
      </tr>
`;
    });

    html += `
    </tbody>
  </table>
</body>
</html>
`;
    return html;
  }

  // Clear logs
  clear() {
    this.logs = [];
  }
}

// Create singleton
const LoggerInstance = new ActivityLogger();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LoggerInstance;
}
