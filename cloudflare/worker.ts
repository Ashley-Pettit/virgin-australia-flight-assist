import { chat } from './chat';

/** Pages are made ahead of time. This answers the chat, and addresses that don't have a page of their own. */
export default {
  async fetch(req: Request, env: { ASSETS: Fetcher; ASH_AI: Fetcher }): Promise<Response> {
    if (new URL(req.url).pathname === '/api/chat') return chat(req, env);
    const page = await env.ASSETS.fetch(req);
    if (page.status !== 404 || req.method !== 'GET' || !(req.headers.get('accept') ?? '').includes('text/html')) return page;
    const shell = await env.ASSETS.fetch(new URL('/_shell', req.url));
    return new Response(shell.body, { status: 200, headers: shell.headers });
  },
};
