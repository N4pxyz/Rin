export function normalizeItem(item, providerName) {
  if (!item || typeof item !== "object") {
    return null;
  }

  const hasHttpUrl =
    typeof item.url === "string" &&
    /^https?:\/\//i.test(item.url);

  const hasInfoHash =
    typeof item.infoHash === "string" &&
    item.infoHash.trim().length > 0;

  if (!hasHttpUrl && !hasInfoHash) {
    return null;
  }

  const normalized = {
    name: item.name || "Direct",
    description: item.description || item.title || "",
    provider: providerName
  };

  if (hasHttpUrl) {
    normalized.url = item.url;
  }

  if (hasInfoHash) {
    normalized.infoHash = item.infoHash.trim();
    if (typeof item.fileIdx === "number") {
      normalized.fileIdx = item.fileIdx;
    }
    if (Array.isArray(item.sources)) {
      normalized.sources = item.sources;
    }
  }

  if (item.behaviorHints && typeof item.behaviorHints === "object") {
    normalized.behaviorHints = item.behaviorHints;
  }

  return normalized;
}
