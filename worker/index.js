const CANONICAL_HOST = 'intellectsalt.com';

const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'fbclid',
  'gclid',
  'gclsrc',
  'dclid',
  'msclkid',
  'twclid',
  'igshid',
  'ref',
  'source',
  'mc_cid',
  'mc_eid',
  'pk_source',
  'pk_medium',
  'pk_campaign',
  'pk_keyword',
  'pk_content',
  '_ga',
  '_gl',
  '_hsenc',
  '_hsmi',
  'oly_anon_id',
  'oly_enc_id',
  'vero_id',
  'wickedid',
  'yclid',
  'sc_campaign',
  'sc_channel',
  'sc_content',
  'sc_medium',
  'sc_outcome',
  'sc_geo',
  'sc_country',
]);

const SECURITY_HEADERS = {
  // Free-plan friendly: static headers only, no Workers paid features.
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  // Tight CSP for a static Astro page: no external scripts/styles; images from self + Cloudflare Images.
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://imagedelivery.net; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto:; upgrade-insecure-requests",
};

const CACHE_BY_PREFIX = [
  ['/_astro/', 'public, max-age=31536000, immutable'],
  ['/favicon.ico', 'public, max-age=604800'],
];

function cacheControlFor(pathname) {
  for (const [prefix, value] of CACHE_BY_PREFIX) {
    if (pathname.startsWith(prefix)) return value;
  }
  if (pathname === '/sitemap.xml' || pathname === '/robots.txt') {
    return 'public, max-age=3600';
  }
  if (/\.(css|js|webp|png|jpg|jpeg|svg|ico|woff2?)$/.test(pathname)) {
    return 'public, max-age=86400';
  }
  return 'public, max-age=3600';
}

export default {
  /**
   * @param {Request} request
   * @param {{ ASSETS: { fetch: (request: Request) => Promise<Response> } }} env
   */
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === `www.${CANONICAL_HOST}` || url.protocol === 'http:') {
      const redirect = new URL(request.url);
      redirect.hostname = CANONICAL_HOST;
      redirect.protocol = 'https:';
      return Response.redirect(redirect.toString(), 301);
    }

    let cleaned = false;
    for (const key of [...url.searchParams.keys()]) {
      if (TRACKING_PARAMS.has(key)) {
        url.searchParams.delete(key);
        cleaned = true;
      }
    }
    if (cleaned) {
      return Response.redirect(url.toString(), 301);
    }

    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
      if (!headers.has(key)) headers.set(key, value);
    }
    if (!headers.has('Cache-Control')) {
      headers.set('Cache-Control', cacheControlFor(url.pathname));
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
