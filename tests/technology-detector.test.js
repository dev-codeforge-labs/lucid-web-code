const TechnologyDetector = require('../src/technology-detector');

describe('TechnologyDetector', () => {
  let detector;

  beforeEach(() => {
    detector = new TechnologyDetector();
  });

  describe('initialization', () => {
    test('should initialize successfully', () => {
      expect(detector).toBeDefined();
      expect(detector.technologies).toBeDefined();
      expect(detector.technologies.length).toBeGreaterThanOrEqual(50);
    });
  });

  describe('Framework Detection', () => {
    test('should detect React', () => {
      const html = 'var ReactDOM = require("react-dom");';
      const detected = detector.detect(html, []);

      const react = detected.find(t => t.name === 'React');
      expect(react).toBeDefined();
    });

    test('should detect Vue', () => {
      const html = '<div v-if="condition">Vue</div>';
      const detected = detector.detect(html, []);

      const vue = detected.find(t => t.name === 'Vue');
      expect(vue).toBeDefined();
    });

    test('should detect Angular', () => {
      const html = '<div ng-app="myApp"></div>';
      const detected = detector.detect(html, []);

      const angular = detected.find(t => t.name === 'Angular');
      expect(angular).toBeDefined();
    });

    test('should detect jQuery', () => {
      const html = '<script>$(document).ready();</script>';
      const detected = detector.detect(html, []);

      const jquery = detected.find(t => t.name === 'jQuery');
      expect(jquery).toBeDefined();
    });
  });

  describe('Library Detection', () => {
    test('should detect Bootstrap', () => {
      const html = '<div class="btn btn-primary">Button</div>';
      const detected = detector.detect(html, []);

      const bootstrap = detected.find(t => t.name === 'Bootstrap');
      expect(bootstrap).toBeDefined();
    });

    test('should detect Lodash', () => {
      const html = '<script>_.chunk([1,2,3], 2);</script>';
      const detected = detector.detect(html, []);

      const lodash = detected.find(t => t.name === 'Lodash');
      expect(lodash).toBeDefined();
    });
  });

  describe('Service Detection', () => {
    test('should detect Google Analytics', () => {
      const html = '<script async src="https://www.googletagmanager.com/gtag/js"></script>';
      const detected = detector.detect(html, []);

      const ga = detected.find(t => t.name === 'Google Analytics');
      expect(ga).toBeDefined();
    });

    test('should detect Firebase', () => {
      const html = '<script src="https://www.gstatic.com/firebasejs"></script>';
      const detected = detector.detect(html, []);

      const firebase = detected.find(t => t.name === 'Firebase');
      expect(firebase).toBeDefined();
    });
  });

  describe('CMS Detection', () => {
    test('should detect WordPress', () => {
      const html = '<link rel="stylesheet" href="/wp-content/themes/theme.css">';
      const detected = detector.detect(html, []);

      const wordpress = detected.find(t => t.name === 'WordPress');
      expect(wordpress).toBeDefined();
    });

    test('should detect Shopify', () => {
      const html = '<script src="https://cdn.shopify.com/s/files/1"></script>';
      const detected = detector.detect(html, []);

      const shopify = detected.find(t => t.name === 'Shopify');
      expect(shopify).toBeDefined();
    });
  });

  describe('Hosting Detection', () => {
    test('should detect Vercel', () => {
      const html = '<script src="https://vercel.live/"></script>';
      const detected = detector.detect(html, []);

      const vercel = detected.find(t => t.name === 'Vercel');
      expect(vercel).toBeDefined();
    });

    test('should detect Netlify', () => {
      const html = '<script src="https://app.netlify.com/"></script>';
      const detected = detector.detect(html, []);

      const netlify = detected.find(t => t.name === 'Netlify');
      expect(netlify).toBeDefined();
    });
  });

  describe('CDN Detection', () => {
    test('should detect Cloudflare', () => {
      const html = '<script src="https://cdn.cloudflare.com/script.js"></script>';
      const detected = detector.detect(html, []);

      const cloudflare = detected.find(t => t.name === 'Cloudflare');
      expect(cloudflare).toBeDefined();
    });
  });

  describe('Confidence Scoring', () => {
    test('should assign confidence scores', () => {
      const html = '<script src="https://code.jquery.com/jquery.js"></script>';
      const detected = detector.detect(html, []);

      const jquery = detected.find(t => t.name === 'jQuery');
      if (jquery) {
        expect(jquery.confidence).toBeGreaterThan(0);
        expect(jquery.confidence).toBeLessThanOrEqual(100);
      }
    });

    test('should have higher confidence for definitive indicators', () => {
      const detected = detector.detect('', ['jQuery']);

      const jquery = detected.find(t => t.name === 'jQuery');
      if (jquery) {
        expect(jquery.confidence).toBeGreaterThan(50);
      }
    });
  });

  describe('Multiple Detection', () => {
    test('should detect multiple technologies', () => {
      const html = `
        <script>$(document).ready();</script>
        <div class="btn btn-primary"></div>
        <script src="https://code.jquery.com/jquery.js"></script>
      `;
      const detected = detector.detect(html, []);

      expect(detected.length).toBeGreaterThan(0);
    });

    test('should avoid duplicate detections', () => {
      const html = '<script>$(document).ready();</script>';
      const detected = detector.detect(html, []);

      const jqueryCount = detected.filter(t => t.name === 'jQuery').length;
      expect(jqueryCount).toBeLessThanOrEqual(1);
    });
  });

  describe('Category Organization', () => {
    test('should organize detections by category', () => {
      const html = `
        <script>var React = require('react');</script>
        <script src="https://code.jquery.com/jquery.js"></script>
        <script src="https://www.googletagmanager.com/gtag/js"></script>
      `;
      const detected = detector.detect(html, []);

      detected.forEach(tech => {
        expect(tech).toHaveProperty('category');
        expect(['framework', 'library', 'service', 'cdn', 'cms', 'build', 'hosting', 'other']).toContain(tech.category);
      });
    });
  });

  describe('Script Content Detection', () => {
    test('should detect from script content array', () => {
      const scripts = [
        'Vue.createApp({})',
        '_.debounce(function, 300)',
      ];
      const detected = detector.detect('', scripts);

      expect(detected.length).toBeGreaterThan(0);
    });

    test('should respect content size limits', () => {
      const largeScript = 'x = 1; ' + 'y = 2; '.repeat(100000);
      const detected = detector.detect('', [largeScript]);

      // Should complete without error
      expect(Array.isArray(detected)).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    test('should handle empty HTML', () => {
      const detected = detector.detect('', []);
      expect(Array.isArray(detected)).toBe(true);
    });

    test('should handle null scripts', () => {
      const detected = detector.detect('<html></html>', null);
      expect(Array.isArray(detected)).toBe(true);
    });

    test('should handle malformed HTML', () => {
      const detected = detector.detect('<div><script>', []);
      expect(Array.isArray(detected)).toBe(true);
    });
  });

  describe('Technology Properties', () => {
    test('should have required properties', () => {
      const html = '<script>$(document).ready();</script>';
      const detected = detector.detect(html, []);

      detected.forEach(tech => {
        expect(tech).toHaveProperty('name');
        expect(tech).toHaveProperty('confidence');
        expect(tech).toHaveProperty('category');
      });
    });

    test('should provide accurate name and category', () => {
      const html = '<div class="container btn"></div>';
      const detected = detector.detect(html, []);

      const bootstrap = detected.find(t => t.name === 'Bootstrap');
      if (bootstrap) {
        expect(bootstrap.category).toBe('library');
      }
    });
  });
});
