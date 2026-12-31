function extractResolution(text) {
  const match = text.match(/\b(2160p|4k|1080p|720p|480p|360p)\b/i);
  return match ? match[1].toLowerCase() : "Direct";
}

function extractSeasonEpisode(text) {
  const seMatch = text.match(/\bS(\d{1,2})[\s._-]*E(\d{1,3})\b/i);
  if (seMatch) {
    return `S${seMatch[1].padStart(2, "0")} . E${seMatch[2].padStart(2, "0")}`;
  }

  const epMatch = text.match(/(?:^|[\s._-])(?:EP?|Episode)\s*(\d{1,3})\b/i);
  if (epMatch) {
    return `E${epMatch[1].padStart(2, "0")}`;
  }

  return "";
}

function extractReleaseType(text) {
  if (/\bWEB[\s._-]?DL\b/i.test(text)) return "WEB-DL";
  if (/\bWEBRip\b/i.test(text)) return "WEBRip";
  if (/\bBluRay|BDRip|BRRip\b/i.test(text)) return "BluRay";
  if (/\bHDTV\b/i.test(text)) return "HDTV";
  return "";
}

function extractCodec(text) {
  if (/\b(x265|h\.?265|hevc)\b/i.test(text)) return "HEVC";
  if (/\b(x264|h\.?264|avc)\b/i.test(text)) return "AVC";
  if (/\bav1\b/i.test(text)) return "AV1";
  return "";
}

function extractSeeders(text) {
  const match = text.match(/(?:👤|seeders?:?)\s*(\d+)/i);
  return match ? `(${match[1]})` : "";
}

function extractReleaseGroup(firstLine) {
  // Cek tag grup di awal seperti [Erai-raws] atau [ToonsHub]
  const bracketMatch = firstLine.match(/^\[([^\]]+)\]/);
  if (bracketMatch) return bracketMatch[1].trim();

  // Cek tag grup di akhir setelah tanda hubung seperti -VARYG atau -Doomdos
  const cleanLine = firstLine.replace(/\.(mkv|mp4|avi|webm)$/i, "");
  const dashMatch = cleanLine.match(/-([A-Za-z0-9_]+)(?:\s*\([^)]+\))?$/);
  if (dashMatch) return dashMatch[1].trim();

  return "";
}

function extractCleanTitle(firstLine) {
  let title = firstLine
    .replace(/^\[[^\]]+\]\s*/, "") // Hapus [Group] di awal
    .replace(/\.(mkv|mp4|avi|webm)$/i, "")
    .replace(/[\s._-]*(?:S\d{1,2}[\s._-]*E\d{1,3}|\bEP?\s*\d{1,3}\b|\b\d{2,3}\b).*$/i, "")
    .replace(/[\(\[].*$/, "")
    .replace(/[._]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (title.length > 22) {
    title = title.substring(0, 22).trim() + "...";
  }

  return title;
}

function extractAudio(text) {
  const audios = [];
  if (/\b(japanese|jpn|jap)\b/i.test(text)) audios.push("Japanese");
  if (/\b(indonesian|indo|ind)\b/i.test(text)) audios.push("Indonesian");
  if (/\b(english|eng)\b/i.test(text)) audios.push("English");
  if (/\b(multi|dual[\s._-]?audio)\b/i.test(text)) audios.push("Multi");
  return [...new Set(audios)];
}

function extractSubs(text) {
  const subs = [];
  if (/\b(indonesian|bahasa\s*indonesia|indo|ind|id)\b/i.test(text)) subs.push("Indonesian");
  if (/\bmulti[\s._-]?subs?\b/i.test(text)) subs.push("Multi");
  return [...new Set(subs)];
}

function formatCustomDescription(rawName, rawDesc) {
  const firstLine = (rawDesc.split("\n")[0] || "").trim();
  const fullText = `${rawName} ${rawDesc}`;

  // Baris 1: Judul + S01 . E12
  const cleanTitle = extractCleanTitle(firstLine);
  const seasonEp = extractSeasonEpisode(firstLine) || extractSeasonEpisode(fullText);
  const line1 = [cleanTitle, seasonEp].filter(Boolean).join("  ");

  // Baris 2: WEB-DL AVC (173) ToonsHub
  const releaseType = extractReleaseType(fullText);
  const codec = extractCodec(fullText);
  const seeders = extractSeeders(rawDesc);
  const group = extractReleaseGroup(firstLine);
  const line2 = [releaseType, codec, seeders, group].filter(Boolean).join(" ");

  // Baris 3: Audio
  const audios = extractAudio(fullText);
  const line3 = audios.length ? `Audio: ${audios.join(", ")}` : "";

  // Baris 4: Sub
  const subs = extractSubs(fullText);
  const line4 = subs.length ? `Sub: ${subs.join(", ")}` : "";

  return [line1, line2, line3, line4].filter(Boolean).join("\n");
}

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

  const rawName = item.name || "";
  const rawDesc = item.description || item.title || "";
  const firstLine = (rawDesc.split("\n")[0] || "").trim();

  const resolution = extractResolution(`${rawName} ${rawDesc}`);
  const formattedDesc = formatCustomDescription(rawName, rawDesc);

  const normalized = {
    name: resolution,
    description: formattedDesc,
    provider: providerName,
    behaviorHints: {
      ...(item.behaviorHints || {}),
      // Simpan nama file asli agar badge warna di Nuvio (HIDIVE, WebDL, AVC, dll) tetap terbaca
      filename: item.behaviorHints?.filename || firstLine
    }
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

  return normalized;
}
