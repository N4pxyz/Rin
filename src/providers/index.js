
import { normalizeItem } from "./adapter.js";

function getProviderBase(manifestUrl) {
  if (typeof manifestUrl !== "string" || !manifestUrl.trim()) {
    throw new Error("Manifest URL belum diatur");
  }

  const url = new URL(manifestUrl.trim());

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Manifest URL harus HTTP atau HTTPS");
  }

  url.search = "";
  url.hash = "";
  url.pathname = url.pathname
    .replace(/\/manifest\.json\/?$/i, "")
    .replace(/\/+$/, "");

  return url.origin + url.pathname;
}

export async function fetchProvider(provider, path, timeout) {
  let timer;

  try {
    const base = getProviderBase(provider.manifestUrl);
    const target = `${base}${path}`;

    const controller = new AbortController();

    timer = setTimeout(() => {
      controller.abort();
    }, timeout);

    const response = await fetch(target, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Stremio"
      }
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    if (!data || !Array.isArray(data.streams)) {
      return [];
    }

    return data.streams
      .map(item => normalizeItem(item, provider.name))
      .filter(Boolean);

  } catch (err) {
    return [];
  } finally {
    if (timer) clearTimeout(timer);
  }
}
