/*
    Podcast App - Modal Component

    This component handles the creation and display of the modal
    window used in the Podcast App.

    The modal displays detailed podcast information such as:

    - Podcast title
    - Description
    - Seasons and episodes
    - Images and additional details

    This component improves user interaction by displaying extra
    content without leaving the current page.

  
*/

import { GenreService } from "../utils/GenreService.js";
import { formatLastUpdated } from "../utils/DateUtils.js";
import { seasons as seasonsData } from "../data.js";

// Cache references to the modal DOM nodes once at module load. They are
// declared in index.html, so they exist by the time this module runs.
const modalEl = document.getElementById("modal");
const modalTitleEl = document.getElementById("modalTitle");
const modalBodyEl = document.getElementById("modalBody");

/**
 * Looks up season details for a podcast id.
 * Returns an empty array when no entry exists so callers can safely
 * render an empty list instead of branching on null.
 *
 * @param {string} podcastId
 * @returns {{title: string, episodes: number}[]}
 */
function getSeasonDetails(podcastId) {
  const entry = seasonsData.find((s) => s.id === podcastId);
  return entry ? entry.seasonDetails : [];
}

/**
 * Builds the inner HTML for the modal body.
 */
function buildBody(podcast) {
  const genreNames = GenreService.getNames(podcast.genres);
  const seasonList = getSeasonDetails(podcast.id);

  const calendarSvg = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>
      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" stroke-width="2"/>
      <line x1="8" y1="3" x2="8" y2="7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <line x1="16" y1="3" x2="16" y2="7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

  const seasonsMarkup =
    seasonList.length > 0
      ? `
        <h3 class="modal-seasons-title">Seasons</h3>
        <div class="season-list">
          ${seasonList
            .map(
              (s) => `
            <div class="season-item">
              <div class="season-info">
                <div class="season-title">${s.title}</div>
              </div>
              <div class="season-episodes">
                ${s.episodes} episode${s.episodes !== 1 ? "s" : ""}
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      `
      : "";

  return `
    <div class="modal-top">
      <div class="modal-cover">
        <span class="modal-cover-label">Large Cover Image</span>
        <img
          src="${podcast.image}"
          alt="${podcast.title} cover"
          onerror="this.style.display='none'"
        />
      </div>
      <div class="modal-info">
        <h3 class="modal-section-title">Description</h3>
        <p class="modal-description">${podcast.description}</p>
        <h3 class="modal-section-title">Genres</h3>
        <div class="modal-genres">
          ${genreNames
            .map((g) => `<span class="genre-tag">${g}</span>`)
            .join("")}
        </div>
        <p class="modal-updated">
          ${calendarSvg}
          Last updated: ${formatLastUpdated(podcast.updated)}
        </p>
      </div>
    </div>
    ${seasonsMarkup}
  `;
}

export const createModal = {
  /**
   * Opens the modal and populates it with the given podcast's details.
   *
   * @param {Object} podcast - Full podcast record from data.js.
   */
  open(podcast) {
    if (!modalEl) return;

    // Render the title separately from the body so the heading can be
    // referenced via `aria-labelledby` for assistive technologies.
    modalTitleEl.textContent = podcast.title;
    modalBodyEl.innerHTML = buildBody(podcast);

    // Toggle visibility and update ARIA so the modal is announced.
    modalEl.classList.add("is-open");
    modalEl.setAttribute("aria-hidden", "false");

    // Lock the page behind the modal: prevents the body from scrolling
    // while the user interacts with the dialog.
    document.body.style.overflow = "hidden";
  },

  /**
   * Closes the modal and restores the page scroll behaviour.
   */
  close() {
    if (!modalEl) return;
    modalEl.classList.remove("is-open");
    modalEl.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  },
};
