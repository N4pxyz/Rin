
export function detectLanguages(text = "") {
  const result = [];

  if (/\b(japanese|jpn|jap)\b/i.test(text)) {
    result.push("Japanese");
  }

  if (/\b(indonesian|indo)\b/i.test(text)) {
    result.push("Indonesian");
  }

  if (/\b(english|eng)\b/i.test(text)) {
    result.push("English");
  }

  if (/\b(multi|dual audio)\b/i.test(text)) {
    result.push("Multi");
  }

  return [...new Set(result)];
}
