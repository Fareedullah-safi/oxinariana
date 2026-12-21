// Lib/sanitizeText.js
// Shared HTML and rich-text utilities.
// All formatting logic is maintained in Lib/fixText.js.
// Preserves existing imports throughout the project.

export {
  fixHtml,
  fixData,
  stripHtml,
  hasText,
  sanitizeHtml,
  sanitizeData,
} from "./fixText";
