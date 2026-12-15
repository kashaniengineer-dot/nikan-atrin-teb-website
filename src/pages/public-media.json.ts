import type { APIRoute } from "astro";
import { getPublicMediaPaths } from "../lib/public-content";

// This endpoint is a build-time manifest only. The build integration reads it,
// copies approved media, and deletes the manifest before the build completes.
export const GET: APIRoute = async () => {
  const paths = await getPublicMediaPaths();
  return new Response(JSON.stringify(paths), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
