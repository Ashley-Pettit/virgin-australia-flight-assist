import { useEffect } from 'react';
import about from '../about.json';

const url = (about as { url?: string }).url ?? `https://${about.slug}.ashley-98e.workers.dev`;
/** Added last, so these win over older values. A page's own title and description still win over these. */
export const shareMeta = [
  { title: about.title }, { name: 'description', content: about.description }, { name: 'theme-color', content: about.theme },
  { property: 'og:type', content: 'website' }, { property: 'og:site_name', content: about.name }, { property: 'og:title', content: about.title }, { property: 'og:description', content: about.description },
  { property: 'og:url', content: `${url}/` }, { property: 'og:image', content: `${url}/share.jpg` }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' },
  { name: 'twitter:card', content: 'summary_large_image' }, { name: 'twitter:title', content: about.title }, { name: 'twitter:description', content: about.description }, { name: 'twitter:image', content: `${url}/share.jpg` },
  { name: 'mobile-web-app-capable', content: 'yes' }, { name: 'apple-mobile-web-app-capable', content: 'yes' }, { name: 'apple-mobile-web-app-title', content: about.name },
];
export const shareLinks = [
  ...((about as { ownIcon?: boolean }).ownIcon ? [] : [{ rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' }]), { rel: 'icon', href: '/icon-192.png', type: 'image/png', sizes: '192x192' }, { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }, { rel: 'manifest', href: '/manifest.webmanifest' },
];
/** The small line at the end of the app: share, add to phone, version. */
export function AppStrip() { useEffect(() => { void import('virtual:strip' as string); }, []); return null; }
