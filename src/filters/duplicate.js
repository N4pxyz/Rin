
export function removeDuplicates(items) {
  const seen = new Set();

  return items.filter(item => {
    const key = [
      item.url || "",
      item.name || "",
      item.description || ""
    ].join("|");

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}
