
/**
 * @file Reusable custom dropdown component.
 *
 * Replaces the native <select> element so we can fully style the
 * options list — most importantly the blue hover/focus highlight that
 * appears as the user moves through the menu with mouse or keyboard.
 *
 * Public shape returned by `createDropdown`:
 *   - getValue() : current selected value
 *   - setValue(v): programmatically change the value (no onChange fire)
 *   - close()    : force-close the menu
 *
 * @principle SRP - Single Responsibility Principle: this module is
 * only responsible for managing dropdown UI state and selection.
 *
 * @param {HTMLElement} root - The `.dropdown` wrapper element.
 * @param {{value: string, label: string}[]} options - Items to render.
 * @param {string} initialValue - The value selected on first render.
 * @param {(value: string) => void} onChange - Fired when the user picks a new value.
 * @returns {{ getValue: () => string, setValue: (v: string) => void, close: () => void }}
 */
export function createDropdown(root, options, initialValue, onChange) {
  // Cache references to the three pieces of the dropdown:
  //   - trigger : the visible button users click to open the menu
  //   - labelEl : the inner <span> that shows the current selection
  //   - menu    : the <ul> that holds the options (hidden by default)
  const trigger = root.querySelector(".dropdown-trigger");
  const labelEl = root.querySelector(".dropdown-label");
  const menu = root.querySelector(".dropdown-menu");

  // Component state. Kept in closure variables rather than on the DOM
  // so the source of truth lives in one place.
  let currentValue = initialValue;
  let isOpen = false;

  // Build the option list. tabindex="-1" keeps options out of the Tab
  // sequence — we manage focus manually via arrow keys instead.
  menu.innerHTML = options
    .map(
      (opt) => `
        <li class="dropdown-option" role="option" data-value="${opt.value}" tabindex="-1">
          ${opt.label}
        </li>
      `
    )
    .join("");

  const optionEls = Array.from(menu.querySelectorAll(".dropdown-option"));

  function setValue(value) {
    currentValue = value;
    const opt = options.find((o) => o.value === value);
    if (opt) labelEl.textContent = opt.label;
    optionEls.forEach((el) => {
      const isSelected = el.dataset.value === value;
      el.classList.toggle("is-active", isSelected);
      el.setAttribute("aria-selected", String(isSelected));
    });
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    root.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
    menu.hidden = false;
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    root.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
    menu.hidden = true;
  }

  function selectValue(value) {
    if (value !== currentValue) {
      setValue(value);
      onChange(value);
    }
    close();
    trigger.focus();
  }

  // Toggle on trigger click. stopPropagation prevents the document-level
  // outside-click handler (further down) from immediately closing the
  // menu we just opened.
  trigger.addEventListener("click", (event) => {
    event.stopPropagation();
    if (isOpen) close();
    else open();
  });

  // Keyboard support on the trigger: Enter, Space, and ArrowDown all
  // open the menu and move focus to the active (or first) option so
  // the user can continue navigating with the arrow keys.
  trigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
      event.preventDefault();
      open();
      const focusEl =
        optionEls.find((el) => el.classList.contains("is-active")) || optionEls[0];
      if (focusEl) focusEl.focus();
    }
  });

  optionEls.forEach((el, i) => {
    el.addEventListener("click", (event) => {
      event.stopPropagation();
      selectValue(el.dataset.value);
    });

    // Keyboard navigation within the menu. ArrowDown/ArrowUp wrap
    // around using modulo arithmetic so the user can keep pressing
    // the same key to cycle through the list.
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectValue(el.dataset.value);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        optionEls[(i + 1) % optionEls.length].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        optionEls[(i - 1 + optionEls.length) % optionEls.length].focus();
      } else if (event.key === "Escape") {
        event.preventDefault();
        close();
        trigger.focus();
      } else if (event.key === "Tab") {
        // Let Tab move focus naturally, but close the menu so it
        // doesn't linger open while the user has moved on.
        close();
      }
    });
  });

  // Close the menu whenever the user clicks anywhere outside this
  // dropdown's root element.
  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) close();
  });

  setValue(initialValue);

  return {
    getValue: () => currentValue,
    setValue,
    close,
  };
}
