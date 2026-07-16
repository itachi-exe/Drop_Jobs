/**
 * Normalize text for pattern matching while preserving
 * enough structure to map matches back to the original.
 */
export function normalizeForScan(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF\u2060\u180E]/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/[\t\f\v]+/g, " ")
    .replace(/\r\n/g, "\n");
}

export function collapseWhitespace(input: string): string {
  return input.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n");
}

export function toSearchable(input: string): string {
  return collapseWhitespace(normalizeForScan(input)).toLowerCase();
}
