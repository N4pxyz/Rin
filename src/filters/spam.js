
const BLOCKED_KEYWORDS = [
  "happy holidays",
  "enjoy free streaming",
  "click to donate",
  "support the project",
  "december goal",
  "telegram bot",
  "donate",
  "donasi",
  "ko-fi",
  "patreon",
  "trakteer",
  "saweria",
  "buy me a coffee"
];

const BLOCKED_DOMAINS = [
  "ko-fi.com",
  "patreon.com",
  "trakteer.id",
  "saweria.co"
];

export function isSpam(item) {
  if (!item) return true;

  const text = [
    item.name || "",
    item.title || "",
    item.description || ""
  ].join(" ").toLowerCase();

  if (
    BLOCKED_KEYWORDS.some(keyword =>
      text.includes(keyword)
    )
  ) return true;

  if (typeof item.url === "string") {
    try {
      const hostname = new URL(item.url).hostname.toLowerCase();

      if (
        BLOCKED_DOMAINS.some(domain =>
          hostname === domain ||
          hostname.endsWith("." + domain)
        )
      ) return true;
    } catch {
      return true;
    }
  }

  return false;
}
