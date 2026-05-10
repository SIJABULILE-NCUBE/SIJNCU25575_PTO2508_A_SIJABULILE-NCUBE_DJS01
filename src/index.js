/*
    Podcast App - Application Entry Point

    This file acts as the main controller of the application.
    It imports data, utility functions, and UI components
    required to run the Podcast App.

    Responsibilities of this file include:

    - Loading podcast data
    - Rendering podcast cards to the page
    - Handling filter and sorting functionality
    - Managing user interactions
    - Opening and closing podcast modals
    - Connecting all modules together

    This file follows a modular JavaScript structure using ES Modules.

*/

import { podcasts } from "./data.js";
import { createModal } from "./components/createModal.js";
import { createGrid } from "./views/createGrid.js";

/**
 * Bootstraps the application:
 *  1. Binds the modal close interactions (button, overlay, Escape).
 *  2. Builds the grid view and renders all podcasts.
 */
function init() {
  // 1a. The "X" button inside the modal header closes the modal.
  const closeBtn = document.getElementById("closeModal");
  if (closeBtn) closeBtn.addEventListener("click", () => createModal.close());

  // 1b. Clicking the dimmed overlay area (outside the modal dialog) closes it.
  const overlay = document.querySelector(".modal-overlay");
  if (overlay) overlay.addEventListener("click", () => createModal.close());

  // 1c. Pressing Escape anywhere on the page closes the modal.
  //     Listening on `document` ensures it works regardless of focus.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") createModal.close();
  });

  // 2. Build the grid view (this also wires the filter & sort dropdowns)
  //    then render the full podcast list as the initial state.
  const grid = createGrid();
  grid.render(podcasts);
}

// Kick off the application as soon as this module is loaded.
init();
