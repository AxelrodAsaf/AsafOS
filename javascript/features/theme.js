import { themeStorageKey } from "../config.js";
import { updateMapThemes } from "./maps.js";

export const initializeTheme = (maps, getMapConfig) => {
  const toggle = document.getElementById("theme-switch-input");
  let boundaryTimer;
  let override;

  try {
    override = JSON.parse(localStorage.getItem(themeStorageKey));
  } catch {
    // Older versions stored a plain theme name without an expiration.
  }

  function syncTheme(manualChoice) {
    const now = new Date();
    const hour = now.getHours();
    const night = hour >= 21 || hour < 6;
    const boundary = new Date(now);
    if (hour >= 21) boundary.setDate(boundary.getDate() + 1);
    boundary.setHours(night ? 6 : 21, 0, 0, 0);

    if (typeof manualChoice === "boolean") {
      override = { dark: manualChoice, until: boundary.getTime() };
      try {
        localStorage.setItem(themeStorageKey, JSON.stringify(override));
      } catch {
        // The switch still works for this page when storage is unavailable.
      }
    }

    const dark = override?.until === boundary.getTime() ? override.dark : night;
    toggle.checked = dark;
    if (document.body.classList.contains("dark") !== dark) {
      document.body.classList.toggle("dark", dark);
      updateMapThemes(maps, getMapConfig(), dark);
    }

    clearTimeout(boundaryTimer);
    boundaryTimer = setTimeout(syncTheme, boundary - now);
  }

  syncTheme();
  toggle.addEventListener("change", () => syncTheme(toggle.checked));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncTheme();
  });
  window.addEventListener("pageshow", () => syncTheme());
};
