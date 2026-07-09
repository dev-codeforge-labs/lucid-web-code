// Technology Stack Detection Module
// Identifies frameworks, libraries, and services used on websites

class TechnologyDetector {
  constructor() {
    this.technologies = this.initializeTechDatabase();
  }

  initializeTechDatabase() {
    return {
      frameworks: [
        { name: 'React', pattern: /react|ReactDOM|__REACT_|\.jsx|useEffect|useState/, confidence: 95 },
        { name: 'Vue.js', pattern: /Vue\.|v-if|v-bind|v-on:|data\(\)\s*{.*return/, confidence: 90 },
        { name: 'Angular', pattern: /angular\.module|ng-app|ng-repeat|@angular/, confidence: 90 },
        { name: 'Svelte', pattern: /svelte|export let|onMount|reactive/, confidence: 85 },
        { name: 'Next.js', pattern: /_next\/|nextjs|getServerSideProps/, confidence: 90 },
        { name: 'Nuxt', pattern: /nuxt|.nuxt\//, confidence: 90 },
        { name: 'Ember.js', pattern: /ember|App\.Router|Ember\.Application/, confidence: 85 },
        { name: 'Backbone.js', pattern: /Backbone|backbone\.js/, confidence: 85 },
      ],

      libraries: [
        { name: 'jQuery', pattern: /jQuery|jquery\.js|\$\(|\.ajax|\.ready/, confidence: 95 },
        { name: 'Bootstrap', pattern: /bootstrap\.css|\.btn|\.container|data-toggle/, confidence: 90 },
        { name: 'D3.js', pattern: /d3\.|d3\.js|d3\.select|d3\.scaleLinear/, confidence: 85 },
        { name: 'Lodash', pattern: /lodash|_\.\w+|_.isArray/, confidence: 80 },
        { name: 'Moment.js', pattern: /moment\.js|moment\(|moment\.locale/, confidence: 85 },
        { name: 'Axios', pattern: /axios\.|axios\.get|axios\.post/, confidence: 85 },
        { name: 'Fetch API', pattern: /fetch\s*\(/, confidence: 70 },
        { name: 'TypeScript', pattern: /\.tsx?|type\s+\w+\s*=|interface\s+\w+/, confidence: 80 },
      ],

      services: [
        { name: 'Google Analytics', pattern: /ga\(|_gat|gtag\(|Google Analytics/, confidence: 95 },
        { name: 'Hotjar', pattern: /hjid|hj\.identify|heatmap\.identify/, confidence: 90 },
        { name: 'Mixpanel', pattern: /mixpanel|\.track\(|\.people/, confidence: 85 },
        { name: 'Firebase', pattern: /firebase|firebaseapp\.com|fb:app_id/, confidence: 90 },
        { name: 'Stripe', pattern: /stripe\.js|Stripe\(|stripe\.com/, confidence: 90 },
        { name: 'Segment', pattern: /analytics\.track|Segment|segment\.com/, confidence: 85 },
        { name: 'Intercom', pattern: /intercom|window\.intercomSettings/, confidence: 85 },
        { name: 'Zendesk', pattern: /zE|zendesk\.com|zendesk\.settings/, confidence: 85 },
      ],

      cdns: [
        { name: 'Cloudflare', pattern: /cloudflare|cf-ray|colo/, confidence: 80 },
        { name: 'AWS CloudFront', pattern: /cloudfront|aws\.amazon\.com/, confidence: 80 },
        { name: 'Akamai', pattern: /akamai|akamaized/, confidence: 75 },
        { name: 'Fastly', pattern: /fastly\.com|X-Served-By.*fastly/, confidence: 75 },
      ],

      cms: [
        { name: 'WordPress', pattern: /wp-content|wp-includes|wordpress/, confidence: 95 },
        { name: 'Drupal', pattern: /drupal|Drupal\.settings/, confidence: 90 },
        { name: 'Shopify', pattern: /shopify|shopifycdn|Shopify\.shop/, confidence: 95 },
        { name: 'Magento', pattern: /magento|mage\.|Magento/, confidence: 85 },
        { name: 'Joomla', pattern: /joomla|SqueezeBox/, confidence: 85 },
      ],

      buildTools: [
        { name: 'Webpack', pattern: /webpackChunk|webpack_require|__webpack/, confidence: 90 },
        { name: 'Vite', pattern: /vite\.js|@vite\/client|import\.meta\.env\.VITE/, confidence: 85 },
        { name: 'Parcel', pattern: /parcel|parcelRequire/, confidence: 80 },
        { name: 'Rollup', pattern: /rollup/, confidence: 70 },
        { name: 'Gulp', pattern: /gulp/, confidence: 70 },
        { name: 'Grunt', pattern: /grunt\./, confidence: 70 },
      ],

      hosting: [
        { name: 'GitHub Pages', pattern: /github\.io|GitHub Pages/, confidence: 85 },
        { name: 'Vercel', pattern: /vercel\.com|_next/, confidence: 85 },
        { name: 'Netlify', pattern: /netlify|netlify\.com/, confidence: 85 },
        { name: 'Heroku', pattern: /herokuapp\.com|Heroku/, confidence: 80 },
        { name: 'AWS', pattern: /amazonaws\.com|aws\.amazon/, confidence: 80 },
        { name: 'Google Cloud', pattern: /appspot\.com|cloud\.google/, confidence: 80 },
        { name: 'Azure', pattern: /azurewebsites\.net|azure\.microsoft/, confidence: 80 },
      ],

      other: [
        { name: 'Modernizr', pattern: /modernizr\.js|Modernizr/, confidence: 85 },
        { name: 'GSAP', pattern: /gsap|gsap\.timeline/, confidence: 80 },
        { name: 'Three.js', pattern: /three\.js|THREE\./, confidence: 85 },
        { name: 'Mapbox', pattern: /mapbox|mapbox-gl/, confidence: 85 },
        { name: 'Chart.js', pattern: /chart\.js|Chart\(|new Chart/, confidence: 85 },
      ],
    };
  }

  detect(html, scripts) {
    const detected = {};
    const allContent = (html + scripts.join(' ')).substring(0, 500000); // Limit to 500KB for performance

    for (const [category, techs] of Object.entries(this.technologies)) {
      detected[category] = [];
      techs.forEach((tech) => {
        if (tech.pattern.test(allContent)) {
          detected[category].push({
            name: tech.name,
            confidence: tech.confidence,
          });
        }
      });
    }

    return {
      detected,
      total: Object.values(detected).reduce((sum, arr) => sum + arr.length, 0),
      categories: Object.keys(detected).filter((cat) => detected[cat].length > 0),
    };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TechnologyDetector;
}
