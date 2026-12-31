
const QUALITY_ORDER = {
  "2160p": 5,
  "4k": 5,
  "1080p": 4,
  "720p": 3,
  "480p": 2,
  "360p": 1
};

export function getQuality(text = "") {
  const match = text.match(
    /\b(2160p|4k|1080p|720p|480p|360p)\b/i
  );

  return match
    ? match[1].toLowerCase()
    : "Direct";
}

export function sortByQuality(items) {
  return [...items].sort((a, b) => {
    const qa = QUALITY_ORDER[
      getQuality(`${a.name || ""} ${a.description || ""}`)
    ] || 0;

    const qb = QUALITY_ORDER[
      getQuality(`${b.name || ""} ${b.description || ""}`)
    ] || 0;

    return qb - qa;
  });
}
