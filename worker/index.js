const CANONICAL_HOST = 'intellectsalt.com';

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

    return env.ASSETS.fetch(request);
  },
};
