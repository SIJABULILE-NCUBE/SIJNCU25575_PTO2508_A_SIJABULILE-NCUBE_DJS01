/**
 * @file Date formatting utilities.
 *
 * Provides two presentations for podcast `updated` dates:
 *  - `formatUpdatedDate` : compact relative form for the card grid
 *                          (e.g. "Updated 2 days ago").
 *  - `formatLastUpdated` : long-form absolute date for the modal
 *                          (e.g. "January 15, 2025").
 *
 * @principle SRP - Single Responsibility Principle: this module only
 * formats dates and never reaches into the DOM or business logic.
 */

/**
 * Returns a human-readable relative time string (e.g. "Updated 2 days ago").
 * @param {string} dateStr - ISO date string.
 * @returns {string}
 */
export function formatUpdatedDate(dateStr) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";

  // Compute the difference in whole days between "now" and the given date.
  // We then bucket that difference into human-friendly ranges (days, weeks,
  // months, years) so the UI never shows awkward strings like "Updated 412 days ago".
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "Updated just now";
  if (diffDays === 0) return "Updated today";
  if (diffDays === 1) return "Updated 1 day ago";
  if (diffDays < 7) return `Updated ${diffDays} days ago`;
  if (diffDays < 14) return "Updated 1 week ago";
  if (diffDays < 30) return `Updated ${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 60) return "Updated 1 month ago";
  if (diffDays < 365) return `Updated ${Math.floor(diffDays / 30)} months ago`;
  if (diffDays < 730) return "Updated 1 year ago";
  return `Updated ${Math.floor(diffDays / 365)} years ago`;
}

/**
 * Returns a long-form date string (e.g. "January 15, 2025").
 * @param {string} dateStr - ISO date string.
 * @returns {string}
 */
export function formatLastUpdated(dateStr) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export const DateUtils = {
  format: formatUpdatedDate,
  formatFull: formatLastUpdated,
};
