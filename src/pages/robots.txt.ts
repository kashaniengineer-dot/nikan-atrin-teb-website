export function GET() {
  const configuredSite = process.env.SITE_URL || process.env.PUBLIC_SITE_URL;
  const isProduction = process.env.BUILD_MODE === "production";
  if (!isProduction || !configuredSite) {
    return new Response("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${configuredSite}/sitemap-index.xml\n`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
