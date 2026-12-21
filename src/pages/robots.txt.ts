export function GET() {
  const configuredSite = process.env.SITE_URL || process.env.PUBLIC_SITE_URL;
  const isProduction = process.env.BUILD_MODE === "production";
  if (!isProduction || !configuredSite) {
    return new Response("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const origin = new URL(configuredSite).origin;
  return new Response(
    `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${origin}/sitemap-index.xml\n`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
