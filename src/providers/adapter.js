
export function normalizeItem(item, providerName) {
  if (!item || typeof item !== "object") {
    return null;
  }

  if (
    typeof item.url !== "string" ||
    !/^https:\/\//i.test(item.url)
  ) {
    return null;
  }

  return {
    name: item.name || "Direct",
    description: item.description || "",
    url: item.url,
    provider: providerName
  };
}
