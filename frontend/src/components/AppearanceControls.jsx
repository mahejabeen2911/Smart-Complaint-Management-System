import React, { useEffect, useState } from "react";

const THEME_KEY = "smart-complaint-theme";
const ROW_HIGHLIGHT_KEY = "smart-complaint-row-highlight";

export default function AppearanceControls() {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark");
  const [rowHighlight, setRowHighlight] = useState(() => localStorage.getItem(ROW_HIGHLIGHT_KEY) !== "off");

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.rowHighlight = rowHighlight ? "on" : "off";
    localStorage.setItem(THEME_KEY, theme);
    localStorage.setItem(ROW_HIGHLIGHT_KEY, rowHighlight ? "on" : "off");
  }, [theme, rowHighlight]);

  return (
    <div className="appearance-controls" aria-label="Appearance settings">
      <label className="appearance-toggle">
        <span className="appearance-toggle-label">{theme === "dark" ? "Dark" : "Light"}</span>
        <input
          type="checkbox"
          checked={theme === "dark"}
          aria-label="Dark theme"
          onChange={(event) => setTheme(event.target.checked ? "dark" : "light")}
        />
        <span className="appearance-switch" aria-hidden="true"><span></span></span>
      </label>
      <label className="appearance-toggle">
        <span className="appearance-toggle-label">Row highlight</span>
        <input
          type="checkbox"
          checked={rowHighlight}
          aria-label="Table row highlight"
          onChange={(event) => setRowHighlight(event.target.checked)}
        />
        <span className="appearance-switch" aria-hidden="true"><span></span></span>
      </label>
    </div>
  );
}