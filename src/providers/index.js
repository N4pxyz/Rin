import { normalizeItem } from "./adapter.js";

async function requestStreams(base, path, providerName, timeout) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${base}${path}`, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Stremio"
      }
    });

    if (!response.ok) return [];
    const data = await response.json();
    if (!Array.isArray(data.streams)) return [];

    return data.streams
      .map(item => normalizeItem(item, providerName))
      .filter(Boolean);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchProvider(provider, path, timeout) {
  const base = provider.manifestUrl
    .replace(/\/manifest\.json\/?$/, "")
    .replace(/\/+$/, "");

  const animeMatch = path.match(/^\/stream\/anime\/(.+)$/i);
  if (animeMatch) {
    const animeRes = await requestStreams(base, path, provider.name, timeout);
    if (animeRes.length > 0) return animeRes;
    return requestStreams(base, `/stream/series/${animeMatch[1]}`, provider.name, timeout);
  }

  return requestStreams(base, path, provider.name, timeout);
}