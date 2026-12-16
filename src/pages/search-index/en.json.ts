import type { APIRoute } from "astro";
import { buildSearchIndexForLocale } from "../../lib/search-content";

export const GET: APIRoute = async () => {
  const index = await buildSearchIndexForLocale("en");
  return new Response(JSON.stringify(index), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
