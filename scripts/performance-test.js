#!/usr/bin/env node

/**
 * Performance Testing Suite for LucidWebCode
 * Tests analyzer speed, memory usage, and efficiency under load
 */

const Analyzer = require('../src/analyzer');
const TechnologyDetector = require('../src/technology-detector');
const AuditorReporter = require('../src/auditor-reporter');

const tests = [];
const results = [];

function logTest(name) {
  console.log(`\n✓ ${name}`);
}

function logMetric(label, value, unit) {
  console.log(`  ${label}: ${value} ${unit}`);
}

function generateHtmlContent(size = 'medium') {
  const templates = {
    small: '<script>eval("x")</script>',
    medium: '<script>' + 'var x = 1;'.repeat(100) + 'eval("code");' + '</script>',
    large: '<script>' + 'var x = 1;'.repeat(5000) + 'eval("code");' + '</script>',
    xlarge: '<script>' + 'var x = 1;'.repeat(50000) + 'eval("code");' + '</script>',
  };
  return templates[size] || templates.medium;
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

// Test 1: Analyzer Performance
function testAnalyzerPerformance() {
  console.log('\n=== Analyzer Performance ===');

  const analyzer = new Analyzer();
  const sizes = ['small', 'medium', 'large', 'xlarge'];

  sizes.forEach(size => {
    const html = generateHtmlContent(size);
    const startTime = performance.now();
    const startMem = process.memoryUsage();

    const result = analyzer.analyze(html, { protectionLevel: 'strict' });

    const endTime = performance.now();
    const endMem = process.memoryUsage();

    const duration = endTime - startTime;
    const memUsed = endMem.heapUsed - startMem.heapUsed;
    const findingCount = result.findings.length;

    logTest(`Analyzer (${size} - ${html.length} bytes)`);
    logMetric('Duration', duration.toFixed(2), 'ms');
    logMetric('Memory', formatBytes(memUsed), '');
    logMetric('Findings', findingCount, 'found');
    logMetric('Speed', ((html.length / duration) * 1000).toFixed(0), 'bytes/sec');

    results.push({
      test: `analyzer-${size}`,
      duration,
      memory: memUsed,
      findings: findingCount,
    });
  });
}

// Test 2: Pattern Matching Performance
function testPatternMatching() {
  console.log('\n=== Pattern Matching Performance ===');

  const analyzer = new Analyzer();
  const testCases = [
    {
      name: 'Single threat',
      html: '<script>eval("x")</script>',
    },
    {
      name: 'Multiple threats',
      html: '<script>eval("x");fetch("url");navigator.geolocation.getCurrentPosition();</script>',
    },
    {
      name: 'Complex code',
      html: '<script>' +
        'eval("x");' +
        'fetch("https://tracker.com").then(r => r.json());' +
        'new Worker("https://miner.com/worker.js");' +
        'navigator.permissions.query({name: "microphone"});' +
        '</script>',
    },
  ];

  testCases.forEach(testCase => {
    const startTime = performance.now();
    const result = analyzer.analyze(testCase.html, {});
    const duration = performance.now() - startTime;

    logTest(`Pattern Matching (${testCase.name})`);
    logMetric('Duration', duration.toFixed(2), 'ms');
    logMetric('Patterns Matched', result.findings.length, 'found');
  });
}

// Test 3: Technology Detection Performance
function testTechnologyDetection() {
  console.log('\n=== Technology Detection Performance ===');

  const detector = new TechnologyDetector();
  const htmlSizes = [
    {
      name: 'Small',
      html: '<script src="https://code.jquery.com/jquery.js"></script>',
    },
    {
      name: 'Medium',
      html: '<script src="https://code.jquery.com/jquery.js"></script>' +
            '<script src="https://getbootstrap.com/bootstrap.js"></script>' +
            '<div class="btn btn-primary"></div>',
    },
    {
      name: 'Large',
      html: '<script>' +
        'var React = require("react");' +
        'var $ = require("jquery");' +
        '_.debounce(function, 300);' +
        '</script>' +
        '<div class="container btn btn-primary"></div>' +
        '<script src="https://www.googletagmanager.com/gtag/js"></script>' +
        '<script src="https://code.jquery.com/jquery.js"></script>' +
        '</script>',
    },
  ];

  htmlSizes.forEach(test => {
    const startTime = performance.now();
    const techs = detector.detect(test.html, []);
    const duration = performance.now() - startTime;

    logTest(`Technology Detection (${test.name})`);
    logMetric('Duration', duration.toFixed(2), 'ms');
    logMetric('Technologies Found', techs.length, 'detected');
  });
}

// Test 4: Report Generation Performance
function testReportGeneration() {
  console.log('\n=== Report Generation Performance ===');

  const analyzer = new Analyzer();
  const detector = new TechnologyDetector();

  // Analyze a complex page
  const html = `
    <html>
      <head>
        <script src="https://code.jquery.com/jquery.js"></script>
      </head>
      <body>
        <script>
          eval("var x = 1");
          fetch("https://tracker.com");
          navigator.geolocation.getCurrentPosition();
          new Worker("https://miner.com/worker.js");
        </script>
        <form action="https://phish.com/steal"></form>
      </body>
    </html>
  `;

  const results = analyzer.analyze(html, {});
  const techs = detector.detect(html, []);
  const reporter = new AuditorReporter(results, techs);

  // Test JSON export
  let startTime = performance.now();
  const json = reporter.exportJSON();
  let duration = performance.now() - startTime;

  logTest('Report Generation (JSON)');
  logMetric('Duration', duration.toFixed(2), 'ms');
  logMetric('Size', formatBytes(json.length), '');

  // Test CSV export
  startTime = performance.now();
  const csv = reporter.exportCSV();
  duration = performance.now() - startTime;

  logTest('Report Generation (CSV)');
  logMetric('Duration', duration.toFixed(2), 'ms');
  logMetric('Size', formatBytes(csv.length), '');

  // Test HTML export
  startTime = performance.now();
  const htmlReport = reporter.exportHTML();
  duration = performance.now() - startTime;

  logTest('Report Generation (HTML)');
  logMetric('Duration', duration.toFixed(2), 'ms');
  logMetric('Size', formatBytes(htmlReport.length), '');

  // Test SARIF export
  startTime = performance.now();
  const sarif = reporter.exportSARIF();
  duration = performance.now() - startTime;

  logTest('Report Generation (SARIF)');
  logMetric('Duration', duration.toFixed(2), 'ms');
  logMetric('Size', formatBytes(sarif.length), '');
}

// Test 5: Stress Test
function testStress() {
  console.log('\n=== Stress Testing ===');

  const analyzer = new Analyzer();

  // Generate very large HTML document
  const veryLargeHtml = '<script>' +
    'eval("x");'.repeat(100) +
    'fetch("url").then(r => r.json());'.repeat(50) +
    'navigator.geolocation.getCurrentPosition();'.repeat(30) +
    '</script>';

  const startTime = performance.now();
  const startMem = process.memoryUsage();

  const result = analyzer.analyze(veryLargeHtml, {});

  const duration = performance.now() - startTime;
  const memUsed = process.memoryUsage().heapUsed - startMem.heapUsed;

  logTest('Stress Test (Very Large HTML)');
  logMetric('HTML Size', formatBytes(veryLargeHtml.length), '');
  logMetric('Duration', duration.toFixed(2), 'ms');
  logMetric('Memory', formatBytes(memUsed), '');
  logMetric('Findings', result.findings.length, 'found');
}

// Test 6: Memory Efficiency
function testMemoryEfficiency() {
  console.log('\n=== Memory Efficiency ===');

  const analyzer = new Analyzer();

  // Run multiple analyses and check for memory leaks
  const runs = 100;
  const memStart = process.memoryUsage().heapUsed;

  for (let i = 0; i < runs; i++) {
    const html = generateHtmlContent('medium');
    analyzer.analyze(html, {});
  }

  const memEnd = process.memoryUsage().heapUsed;
  const avgMemPerRun = (memEnd - memStart) / runs;

  logTest('Memory Efficiency Test');
  logMetric('Runs', runs, 'iterations');
  logMetric('Total Memory Used', formatBytes(memEnd - memStart), '');
  logMetric('Avg Per Run', formatBytes(avgMemPerRun), '');
}

// Run all tests
console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║  LucidWebCode Performance Testing Suite v1.0.0             ║');
console.log('║  Comprehensive performance and efficiency benchmarks       ║');
console.log('╚════════════════════════════════════════════════════════════╝');

try {
  testAnalyzerPerformance();
  testPatternMatching();
  testTechnologyDetection();
  testReportGeneration();
  testStress();
  testMemoryEfficiency();

  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║  ✅ All Performance Tests Completed Successfully           ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  process.exit(0);
} catch (error) {
  console.error('\n❌ Performance Test Error:', error.message);
  process.exit(1);
}
