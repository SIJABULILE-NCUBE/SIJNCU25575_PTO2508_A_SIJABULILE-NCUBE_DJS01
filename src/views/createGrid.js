/*
    Podcast App - Grid View Renderer

    This file is responsible for rendering the podcast grid layout
    displayed on the main page.

    Responsibilities include:

    - Displaying podcast cards in a grid format
    - Updating the UI when filters or sorting change
    - Managing dynamic rendering of podcast content

    This view component helps separate UI rendering logic from
    application logic.


*/

import { createPodcastCard } from "../components/createPodcastCard.js";
import { createModal } from "../components/createModal.js";
import { createDropdown } from "../components/createDropdown.js";
import { genres } from "../data.js";

/**
 * Builds and wires up the grid view.
 *
 * Returns a small public API with a single `render(podcasts)` method
 * so the caller can populate the grid without knowing how filtering,
 * sorting, or DOM rendering work internally.
 *
 * @returns {{ render: (podcasts: Object[]) => void }}
 */
export function createGrid() {
  // DOM references — these elements are declared in index.html.
  const gridEl = document.getElementById("podcastGrid");
  const genreEl = document.getElementById("genreFilter");
  const sortEl = document.getElementById("sortFilter");

  // View state: the full data set + the user's current filter/sort.
  let allPodcasts = [];
  let selectedGenre = "all";
  let sortBy = "recent";

  // Build the genre dropdown's options. "All Genres" is always first
  // so the user has a reset option without needing a separate button.
  const genreOptions = [
    { value: "all", label: "All Genres" },
    ...genres.map((g) => ({ value: String(g.id), label: g.title })),
  ];

  // Sort options shown in the second dropdown.
  const sortOptions = [
    { value: "recent", label: "Recently Updated" },
    { value: "popular", label: "Most Popular" },
    { value: "newest", label: "Newest" },
  ];

  // Initialize both dropdowns. The onChange callbacks update local
  // state and re-run the filter pipeline so the grid stays in sync.
  if (genreEl) {
    createDropdown(genreEl, genreOptions, "all", (value) => {
      selectedGenre = value;
      applyFilters();
    });
  }

  if (sortEl) {
    createDropdown(sortEl, sortOptions, "recent", (value) => {
      sortBy = value;
      applyFilters();
    });
  }

  /**
   * Filters and sorts the podcast list, then re-renders the grid.
   * Always works on a copy of `allPodcasts` so the original data is
   * never mutated by `.sort()`.
   */
  function applyFilters() {
    let list = [...allPodcasts];

    // Genre filter: keep podcasts that include the chosen genre id.
    if (selectedGenre !== "all") {
      const id = Number(selectedGenre);
      list = list.filter((p) => p.genres.includes(id));
    }

    // Sort the filtered list. "popular" uses season count as a proxy
    // for popularity since the data has no listen-count field.
    switch (sortBy) {
      case "popular":
        list.sort((a, b) => Number(b.seasons) - Number(a.seasons));
        break;
      case "newest":
      case "recent":
      default:
        list.sort(
          (a, b) => new Date(b.updated).getTime() - new Date(a.updated).getTime()
        );
        break;
    }

    renderCards(list);
  }

  /**
   * Renders the given list of podcasts as cards inside the grid.
   * Uses a DocumentFragment so we only touch the live DOM once,
   * which avoids layout thrashing on long lists.
   */
  function renderCards(list) {
    if (!gridEl) return;
    gridEl.innerHTML = "";

    // Empty state: shown when the active filters exclude every podcast.
    if (list.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No podcasts match the selected filters.";
      gridEl.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    list.forEach((podcast) => {
      // Each card is wired to open the modal on click/keypress.
      fragment.appendChild(createPodcastCard(podcast, createModal.open));
    });
    gridEl.appendChild(fragment);
  }

  return {
    render(podcasts) {
      allPodcasts = Array.isArray(podcasts) ? podcasts : [];
      applyFilters();
    },
  };
}
