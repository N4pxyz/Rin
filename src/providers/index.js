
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

    console.log("[Rin] Provider:", provider.name);
    console.log("[Rin] Target URL:", target);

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

    console.log("[Rin] HTTP status:", response.status);

    if (!response.ok) {
      const retryAfter = response.headers.get("Retry-After");
      const errorBody = await response.text();

      console.error("[Rin] Provider HTTP error:", {
        status: response.status,
        statusText: response.statusText,
        retryAfter,
        body: errorBody.slice(0, 1000)
      });

      return [];
    }

    const data = await response.json();

    console.log("[Rin] Response keys:", Object.keys(data || {}));

    console.log(
      "[Rin] Raw stream count:",
      Array.isArray(data?.streams)
        ? data.streams.length
        : "Invalid streams"
    );

    if (!data || !Array.isArray(data.streams)) {
      console.error("[Rin] Invalid provider response format");
      return [];
    }

    const normalized = data.streams
      .map(item => normalizeItem(item, provider.name))
      .filter(Boolean);

    console.log("[Rin] Normalized stream count:", normalized.length);

    if (data.streams.length > 0 && normalized.length === 0) {
      console.error(
        "[Rin] All streams failed normalization. First item:",
        JSON.stringify(data.streams[0])
      );
    }

    return normalized;

  } catch (err) {
    console.error("[Rin] Fetch error:", {
      name: err?.name || "Error",
      message: err?.message || String(err)
    });

    return [];

  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}
