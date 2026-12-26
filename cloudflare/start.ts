/** Pages are made ahead of time, so they load straight from Cloudflare's network without running any code. */
export const start = {
  // a blank frame of the app, for addresses that have no ready-made page
  spa: { enabled: true, maskPath: '/?frame', prerender: { outputPath: '/_shell', crawlLinks: false } },
  prerender: { enabled: true, crawlLinks: true, autoStaticPathsDiscovery: true, failOnError: true },
};
