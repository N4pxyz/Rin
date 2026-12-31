import { normalizeItem } from "./adapter.js";

export async function fetchProvider(provider, path, timeout) {
  const base = provider.manifestUrl
    .replace(/\/manifest\.json\/?$/, "")
    .replace(/\/+$/, "");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const target = `${base}${path}`;

    const response = await fetch(target, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Stremio"
      }
    });

    const rawText = await response.text();

    if (!response.ok) {
      return [{
        name: `HTTP ${response.status}`,
        description: `Gagal dari ${provider.name}\nURL: ${target}\nRespon: ${rawText.slice(0, 150)}`,
        url: "https://example.com"
      }];
    }

    const data = JSON.parse(rawText);

    if (!Array.isArray(data.streams) || data.streams.length === 0) {
      return [{
        name: "KOSONG (0 STREAM)",
        description: `Status 200 OK tapi 0 hasil\nURL: ${target}\nRaw: ${rawText.slice(0, 150)}`,
        url: "https://example.com"
      }];
    }

    return data.streams
      .map(item => normalizeItem(item, provider.name))
      .filter(Boolean);

  } catch (err) {
    return [{
      name: "ERROR",
      description: String(err.message || err),
      url: "https://example.com"
    }];
  } finally {
    clearTimeout(timer);
  }
}
