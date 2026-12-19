import { normalizePagePath } from "./routes";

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
    return new URL(normalizePagePath(path), site).href;
  } catch {
    return undefined;
  }
}

export function isPreviewBuild(): boolean {
  return process.env.BUILD_MODE !== "production";
}

export function configuredSiteUrl(): string | undefined {
  return process.env.SITE_URL || process.env.PUBLIC_SITE_URL;
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
