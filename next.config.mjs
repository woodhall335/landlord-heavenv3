/** @type {import('next').NextConfig} */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import retiredPublicRoutes from './config/retired-public-routes.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const retiredPublicRedirects = Object.entries(retiredPublicRoutes.routeRedirects).map(
  ([source, destination]) => ({
    source,
    destination,
    permanent: true,
  })
);
const section8GroundRedirects = [
  '1',
  '1a',
  '2',
  '7a',
  '8',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '17',
].map((ground) => ({
  source: `/how-to-evict-a-tenant-using-ground-${ground}`,
  destination: `/section-8-grounds/how-to-evict-a-tenant-using-ground-${ground}`,
  permanent: true,
}));
const apiStaticImageTraceExcludes = [
  './public/images/wizard-icons/**/*',
  './public/images/blog/**/*',
  './public/images/generated/**/*',
  './public/images/illustrations/**/*',
  './public/images/heroes/**/*',
  './public/images/whyitmatters/**/*',
  './public/images/mascots/**/*',
  './public/images/previews/**/*',
  './public/images/ask jeaven page mascot.png',
  './public/images/complete pack.png',
  './public/images/eviction owl.png',
  './public/images/herobg.png',
  './public/images/heromascot.png',
  './public/checklists/**/*',
];

const nextConfig = {
  /* config options here */
  reactCompiler: true,
  // Allow images to be fetched by email clients (Outlook proxy, etc.)
  async headers() {
    return [
      {
        source: '/:path*.png',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/:path*.jpg',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/official-forms/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Consolidate every www request onto the canonical host in one hop.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.landlordheaven.co.uk' }],
        destination: 'https://landlordheaven.co.uk/:path*',
        permanent: true,
      },
      ...retiredPublicRedirects,
      ...section8GroundRedirects,
      {
        source: '/evict-tenant-landlord-moving-back-in',
        destination: '/section-8-grounds/how-to-evict-a-tenant-using-ground-1',
        permanent: true,
      },
      // Legacy/old URLs that were indexed by search engines

      // NOTE: /section-21-vs-section-8 is now an active SEO landing page route.
      // Keep legacy /section-8-vs-section-21 page live separately, but do not
      // redirect this slug so the intent cluster can be indexed distinctly.
      {
        source: '/tools/validators/money-claim',
        destination: '/products/money-claim',
        permanent: true,
      },
      {
        source: '/tools/validators/scotland-notice-to-leave',
        destination: '/scotland-eviction-notices',
        permanent: true,
      },
      {
        source: '/tools/validators/tenancy-agreement',
        destination: '/tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/tenancy-agreements/premium',
        destination: '/products/ast',
        permanent: true,
      },
      {
        source: '/tools/validators/wales-notice',
        destination: '/wales-eviction-notices',
        permanent: true,
      },
      {
        source: '/\\$',
        destination: '/',
        permanent: true,
      },
      {
        source: '/&',
        destination: '/',
        permanent: true,
      },
      {
        source: '/blog/how-long-',
        destination: '/blog/how-long-does-eviction-take-uk',
        permanent: true,
      },
      {
        source: '/tenancy-agreements/standard',
        destination: '/tenancy-agreement-template-uk',
        permanent: true,
      },
      {
        source: '/products/eviction-notice',
        destination: '/products/notice-only',
        permanent: true,
      },
      {
        source: '/products/rent-tracker',
        destination: '/pricing',
        permanent: true,
      },
      {
        source: '/products',
        destination: '/pricing',
        permanent: true,
      },
      {
        source: '/products/tenancy-agreement',
        destination: '/tenancy-agreement-template-uk',
        permanent: true,
      },
      {
        source: '/tools/section-21-validator',
        destination: '/eviction-notice-template',
        permanent: true,
      },
      {
        source: '/tenancy-agreements',
        destination: '/tenancy-agreement-template-uk',
        permanent: true,
      },
      {
        source: '/tenancy-agreements/england-wales',
        destination: '/tenancy-agreement-template-uk',
        permanent: true,
      },
      {
        source: '/legal-proceedings',
        destination: '/products/complete-pack',
        permanent: true,
      },
      // Consolidate duplicate money claim product pages
      {
        source: '/products/money-claim-pack',
        destination: '/products/money-claim',
        permanent: true,
      },
      // True duplicate SEO landing URLs -> canonical SEO landing pages
      {
        source: '/eviction-notice-uk',
        destination: '/eviction-notice-template',
        permanent: true,
      },
      {
        source: '/eviction-notice',
        destination: '/eviction-notice-template',
        permanent: true,
      },
      {
        source: '/section-8-notice-guide',
        destination: '/section-8-notice',
        permanent: true,
      },
      {
        source: '/blog/england-bailiff-eviction',
        destination: '/blog/bailiff-eviction-day-what-to-expect',
        permanent: true,
      },
      {
        source: '/lodger-agreement-template',
        destination: '/lodger-agreement',
        permanent: true,
      },
      {
        source: '/hmo-tenancy-agreement-template',
        destination: '/hmo-shared-house-tenancy-agreement',
        permanent: true,
      },
      {
        source: '/rent-increase/rent-increase-rules-uk',
        destination: '/rent-increase',
        permanent: true,
      },

      // Money claim canonicalization
      {
        source: '/mcol-money-claim-online',
        destination: '/money-claim-online-mcol',
        permanent: true,
      },
      {
        source: '/money-claim-rent-arrears',
        destination: '/money-claim-unpaid-rent',
        permanent: true,
      },
      {
        source: '/claim-rent-arrears-tenant',
        destination: '/money-claim-unpaid-rent',
        permanent: true,
      },

      // Tenancy agreement alias consolidation (jurisdiction-specific)
      {
        source: '/assured-shorthold-tenancy-agreement',
        destination: '/assured-shorthold-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/ast-tenancy-agreement-template',
        destination: '/assured-shorthold-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/ast-template-england',
        destination: '/assured-shorthold-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/occupation-contract-template-wales',
        destination: '/wales-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/standard-occupation-contract-wales',
        destination: '/wales-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/tenancy-agreements/wales',
        destination: '/wales-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/scottish-tenancy-agreement-template',
        destination: '/private-residential-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/prt-template-scotland',
        destination: '/private-residential-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/prt-tenancy-agreement-template-scotland',
        destination: '/private-residential-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/private-residential-tenancy-agreement-scotland',
        destination: '/private-residential-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/tenancy-agreements/scotland',
        destination: '/private-residential-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/warrant-of-possession',
        destination: '/warrant-of-possession-guide',
        permanent: true,
      },
      {
        source: '/tenancy-agreement-northern-ireland',
        destination: '/northern-ireland-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/tenancy-agreement-template-northern-ireland',
        destination: '/northern-ireland-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/ni-private-tenancy-agreement',
        destination: '/northern-ireland-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/ni-tenancy-agreement-template-free',
        destination: '/northern-ireland-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/tenancy-agreements/northern-ireland',
        destination: '/northern-ireland-tenancy-agreement-template',
        permanent: true,
      },
      {
        source: '/wales-eviction-notice-template',
        destination: '/wales-eviction-notices',
        permanent: true,
      },
      {
        source: '/scotland-notice-to-leave-template',
        destination: '/scotland-eviction-notices',
        permanent: true,
      },
      {
        source: '/court-bailiff-eviction-guide',
        destination: '/bailiff-eviction-process',
        permanent: true,
      },
      {
        source: '/tenant-refusing-inspection',
        destination: '/tenant-refusing-access',
        permanent: true,
      },
      {
        source: '/tenant-wont-leave',
        destination: '/tenant-refuses-to-leave-after-notice',
        permanent: true,
      },
      // HMO Pro is parked
      {
        source: '/hmo-pro',
        destination: '/',
        permanent: false, // temporary redirect since feature may return
      },

      // ===========================================
      // Regional Product Restrictions (January 2026)
      // Wales/Scotland complete_pack and money_claim are no longer available
      // Redirect to notice_only for these regions
      // ===========================================

      // Wales eviction/money claim wizard redirects
      {
        source: '/wizard',
        has: [
          { type: 'query', key: 'product', value: 'complete_pack' },
          { type: 'query', key: 'jurisdiction', value: 'wales' },
        ],
        destination: '/wizard?product=notice_only&jurisdiction=wales',
        permanent: true,
      },
      {
        source: '/wizard',
        has: [
          { type: 'query', key: 'product', value: 'money_claim' },
          { type: 'query', key: 'jurisdiction', value: 'wales' },
        ],
        destination: '/wizard?product=notice_only&jurisdiction=wales',
        permanent: true,
      },

      // Scotland eviction/money claim wizard redirects
      {
        source: '/wizard',
        has: [
          { type: 'query', key: 'product', value: 'complete_pack' },
          { type: 'query', key: 'jurisdiction', value: 'scotland' },
        ],
        destination: '/wizard?product=notice_only&jurisdiction=scotland',
        permanent: true,
      },
      {
        source: '/wizard',
        has: [
          { type: 'query', key: 'product', value: 'money_claim' },
          { type: 'query', key: 'jurisdiction', value: 'scotland' },
        ],
        destination: '/wizard?product=notice_only&jurisdiction=scotland',
        permanent: true,
      },

      // Northern Ireland: redirect all eviction/money claim to tenancy agreement
      {
        source: '/wizard',
        has: [
          { type: 'query', key: 'product', value: 'complete_pack' },
          { type: 'query', key: 'jurisdiction', value: 'northern-ireland' },
        ],
        destination: '/wizard?product=tenancy_agreement&jurisdiction=northern-ireland',
        permanent: true,
      },
      {
        source: '/wizard',
        has: [
          { type: 'query', key: 'product', value: 'money_claim' },
          { type: 'query', key: 'jurisdiction', value: 'northern-ireland' },
        ],
        destination: '/wizard?product=tenancy_agreement&jurisdiction=northern-ireland',
        permanent: true,
      },
      {
        source: '/wizard',
        has: [
          { type: 'query', key: 'product', value: 'notice_only' },
          { type: 'query', key: 'jurisdiction', value: 'northern-ireland' },
        ],
        destination: '/wizard?product=tenancy_agreement&jurisdiction=northern-ireland',
        permanent: true,
      },
    ];
  },
  devIndicators: false,
  outputFileTracingExcludes: {
    // Route keys match request paths, even when App Router lives under src/app.
    // Using /app/api/** here did not match any route, so visual-only public assets
    // were copied into every API function trace and prevented Vercel from bundling
    // the application within the Hobby function limit.
    '/api/*': apiStaticImageTraceExcludes,
    '/money-claim': apiStaticImageTraceExcludes,
    '/api/admin/test-artifacts/**': ['artifacts/**/*'],
    '/api/admin/test-artifacts/complete-pack/england/section21': ['artifacts/**/*'],
    '/api/admin/test-artifacts/complete-pack/england/section8': ['artifacts/**/*'],
    '/api/admin/test-artifacts/complete-pack/download': ['artifacts/**/*'],
  },
  outputFileTracingIncludes: {
    '/money-claim': [
      './config/jurisdictions/_shared/print/brand.css',
      './config/jurisdictions/_shared/print/illustrations/*.{webp,jpg}',
      './public/images/logo.png',
    ],
    '/api/**': [
      './config/jurisdictions/_shared/print/brand.css',
      './config/jurisdictions/_shared/print/components.hbs',
      './config/jurisdictions/_shared/print/illustrations/*.webp',
      './config/jurisdictions/_shared/print/illustrations/*.jpg',
      './public/images/logo.png',
      './public/official-forms/**/*',
      './artifacts/update/Form_3A_legal_wording_for_possession_grounds.pdf',
      './artifacts/update/Form_3A_guidance_for_landlords.pdf',
    ],
    '/api/golden-pack-samples/**': ['./artifacts/golden-packs/**/*'],
    '/samples/regional/*': ['./artifacts/golden-packs/manifest.json', './artifacts/golden-packs/*/manifest.json'],
  },
  // Allow localhost for development
  allowedDevOrigins: ['localhost:5000', 'localhost:3000'],
  // Exclude PDF libraries from webpack bundling (they have native dependencies)
  // NOTE: @sparticuz/chromium must NOT be in this list - it needs to be bundled for Vercel
  serverExternalPackages: ['pdfjs-dist', 'pdf-parse', 'canvas', 'puppeteer-core', 'puppeteer'],
  experimental: {
    serverActions: {
      // Restrict to production domain and localhost for development
      allowedOrigins: ['localhost:5000', 'localhost:3000', 'landlordheaven.co.uk', 'www.landlordheaven.co.uk'],
    },
  },
  webpack: (config) => {
    // Ensure `@/` imports always resolve to `src/` in all build environments,
    // but allow `@/config/*` to resolve to the repo-root `config/` directory.
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@/config': path.resolve(__dirname, 'config'),
      '@': path.resolve(__dirname, 'src'),
    };

    // Suppress handlebars require.extensions warning (harmless)
    config.ignoreWarnings = [
      ...(config.ignoreWarnings || []),
      {
        module: /node_modules\/handlebars\/lib\/index\.js/,
        message: /require\.extensions is not supported/,
      },
    ];

    return config;
  },
};

export default nextConfig;
