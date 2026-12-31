
import { VERSION, CONFIG, getProviders } from "./config.js";
import { isSpam } from "./filters/spam.js";
import { sortByQuality } from "./filters/quality.js";
import { removeDuplicates } from "./filters/duplicate.js";
import { fetchProvider } from "./providers/index.js";

const MANIFEST = {
  id: CONFIG.id,
  version: VERSION,
  name: CONFIG.name,
  description: "Rin Multi-Source Addon",
  resources: ["stream"],
  types: ["movie", "series", "anime"],
  idPrefixes: ["tt", "tmdb", "kitsu", "anilist"],
  catalogs: []
};

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json; charset=utf-8"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: HEADERS
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: HEADERS
      });
    }

    if (request.method !== "GET") {
      return json({ error: "Method Not Allowed" }, 405);
    }

    if (
      path === "/" ||
      path === "/manifest.json"
    ) {
      return json(MANIFEST);
    }

    if (path === "/health") {
      return json({
        status: "ok",
        name: CONFIG.name,
        version: VERSION,
        providers: getProviders(env).length
      });
    }

    if (!path.startsWith("/stream/")) {
      return json({ error: "Not Found" }, 404);
    }

    const providers = getProviders(env);

    if (!providers.length) {
      return json({ streams: [] });
    }

    const results = await Promise.all(
      providers.map(provider =>
        fetchProvider(
          provider,
          path + url.search,
          CONFIG.timeout
        )
      )
    );

    const streams = removeDuplicates(
      results.flat()
        .filter(stream => !isSpam(stream))
    );

    return json({
      streams: sortByQuality(streams).slice(
        0,
        CONFIG.maxResults
      )
    });
  }
};
