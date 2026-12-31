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

    if (!response.ok) {
      return [{
        name: `STATUS ${response.status}`,
        description: `Diblokir / Gagal (${response.statusText})\nURL: ${target}`,
        url: "https://example.com"
      }];
    }

    const data = await response.json();

    if (!Array.isArray(data.streams) || data.streams.length === 0) {
      return [{
        name: "STATUS 200 (KOSONG)",
        description: `Tidak diblokir, tapi 0 hasil untuk ID ini\nURL: ${target}`,
        url: "https://example.com"
      }];
    }

    return data.streams
      .map(item => normalizeItem(item, provider.name))
      .filter(Boolean);

  } catch (err) {
    return [{
      name: "ERROR KONEKSI",
      description: String(err.message || err),
      url: "https://example.com"
    }];
  } finally {
    clearTimeout(timer);
  }
}
