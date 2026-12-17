import type { APIRoute } from 'astro';

// Lets search engines crawl everything, and points them at the sitemap when
// the site's address (PUBLIC_SITE_URL) is known.
export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (site) lines.push('', `Sitemap: ${new URL('sitemap-index.xml', site)}`);
  return new Response(`${lines.join('\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
