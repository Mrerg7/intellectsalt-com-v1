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
    for (const key of url.searchParams.keys()) {
      if (TRACKING_PARAMS.has(key)) {
        url.searchParams.delete(key);
        cleaned = true;
      }
    }
    if (cleaned) {
      return Response.redirect(url.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
