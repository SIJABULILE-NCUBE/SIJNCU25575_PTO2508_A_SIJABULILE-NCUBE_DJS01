/*
    Podcast App - Podcast Card Component

    This component is responsible for generating podcast preview cards
    displayed on the main page.

    Each card displays important podcast information including:

    - Podcast image
    - Title
    - Genre information
    - Number of seasons
    - Last updated date

    The component creates reusable card elements dynamically using
    JavaScript.

*/

import { formatUpdatedDate } from "../utils/DateUtils.js";
import { GenreService } from "../utils/GenreService.js";

/**
 * Creates a single podcast preview card.
 *
 * @param {Object}   podcast       - Podcast object from data.js.
 * @param {Function} onCardClick   - Callback invoked when the card is
 *                                   activated by mouse or keyboard.
 * @returns {HTMLElement} The fully populated <article> element.
 */
export function createPodcastCard(podcast, onCardClick) {
  // Use <article> so each card is a self-contained content unit.
  const card = document.createElement("article");
  card.classList.add("podcast-card");

  // The card is interactive — make it reachable via keyboard (Tab) and
  // expose its role so screen readers announce it as a button.
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `${podcast.title}, view details`);

  // Resolve raw genre IDs into display names, and coerce season count
  // to a number so the template can format it safely.
  const genreNames = GenreService.getNames(podcast.genres);
  const seasonCount = Number(podcast.seasons) || 0;

  card.innerHTML = `
    <div class="podcast-cover">
      <span class="podcast-cover-label">Podcast Cover</span>
      <img
        src="${podcast.image}"
        alt="${podcast.title} cover"
        loading="lazy"
        onerror="this.style.display='none'"
      />
    </div>
    <div class="podcast-content">
      <h2 class="podcast-title">${podcast.title}</h2>
      <p class="podcast-seasons">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>
          <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" stroke-width="2"/>
          <line x1="8" y1="3" x2="8" y2="7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          <line x1="16" y1="3" x2="16" y2="7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        ${seasonCount} season${seasonCount !== 1 ? "s" : ""}
      </p>
      <div class="podcast-genres">
        ${genreNames
          .map((g) => `<span class="genre-tag">${g}</span>`)
          .join("")}
      </div>
      <p class="podcast-updated">${formatUpdatedDate(podcast.updated)}</p>
    </div>
  `;

  // Mouse activation: open the detail modal.
  card.addEventListener("click", () => onCardClick(podcast));

  // Keyboard activation: Enter and Space mirror the click behaviour so
  // the card is accessible without a pointing device. preventDefault on
  // Space stops the browser from scrolling the page.
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onCardClick(podcast);
    }
  });

  return card;
}
