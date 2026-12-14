export function isPlaceholderSite(site: URL | undefined): boolean {
  if (!site) return true;
  const host = site.hostname.toLowerCase();
  return (
    host === "example.invalid" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".example")
  );
}

export function canonicalUrl(site: URL | undefined, path: string): string | undefined {
  if (isPlaceholderSite(site)) return undefined;
  try {
    return new URL(path, site).href;
  } catch {
    return undefined;
  }
}
