import { normalizeItem } from "./adapter.js";

export async function fetchProvider(provider, path, timeout) {
  const base = provider.manifestUrl
    .replace(/\/manifest\.json\/?$/, "")
    .replace(/\/+$/, "");

  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    timeout
  );

  try {
    const target = new URL(
      path,
      base + "/"
    );

    const response = await fetch(target, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Stremio"
      }
    });

    if (!response.ok) return [];

    const data = await response.json();

    if (!Array.isArray(data.streams)) {
      return [];
    }

    return data.streams
      .map(item => normalizeItem(item, provider.name))
      .filter(Boolean);

  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}
