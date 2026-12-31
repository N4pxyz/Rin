export function removeDuplicates(items) {
  const seen = new Set();

  return items.filter(item => {
    const identifier =
      item.url ||
      `${item.infoHash || ""}:${item.fileIdx ?? ""}`;

    const key = [
      identifier,
      item.name || "",
      item.description || ""
    ].join("|");

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}
