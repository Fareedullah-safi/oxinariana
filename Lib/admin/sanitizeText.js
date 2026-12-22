// Removes HTML tags and extra spaces. Use for plain-text labels (names, titles, previews).
export const stripHtml = (h) =>
  String(h ?? "")
    .replace(/<[^>]*>|&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
