
import { normalizeItem } from "./adapter.js";

export async function fetchProvider(provider, path, timeout = 12000) {
  if (!provider || !provider.manifestUrl) {
    return [];
  }

  const base = provider.manifestUrl
    .trim()
    .replace(/\/manifest\.json\/?$/i, "")
    .replace(/\/+$/, "");

  if (!base) {
    return [];
  }

  const target = new URL(
    path.replace(/^\/+/, ""),
    base + "/"
  );

  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, timeout);

  try {
    const response = await fetch(target, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json"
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

  } catch (error) {
    return [];

  } finally {
    clearTimeout(timer);
  }
}
