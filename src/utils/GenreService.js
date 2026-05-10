/*
    Podcast App - Genre Service

    This file contains helper functions related to podcast genres.

    Responsibilities include:

    - Mapping genre IDs to genre names
    - Formatting genre information
    - Supporting the filter functionality
    - Providing reusable genre-related logic

    Separating genre functionality into its own service improves
    maintainability and organization within the application.

*/
import { genres } from "../data.js";

export const GenreService = {
  /**
   * Resolves an array of genre IDs to an array of genre titles.
   * Unknown IDs fall back to the literal string "Unknown" so the UI
   * never breaks on a stale or missing reference.
   *
   * @param {number[]} genreIds - Array of genre IDs (e.g. `[1, 2]`).
   * @returns {string[]} Array of genre titles in the same order.
   */
  getNames(genreIds) {
    return genreIds.map(
      (id) => genres.find((g) => g.id === id)?.title || "Unknown"
    );
  },
};