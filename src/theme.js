// Dark and light mode. Runs before the page is drawn, so the colours never flash.
// It follows the visitor's phone or computer until they press the button; then
// their choice is kept in this browser.
const KEY = "mg-theme";
const root = document.documentElement;
const deviceDark = matchMedia("(prefers-color-scheme: dark)");

function savedTheme() {
  try { return localStorage.getItem(KEY); } catch { return null; } // private mode
}
function applyTheme() {
  const dark = (savedTheme() || (deviceDark.matches ? "dark" : "light")) === "dark";
  root.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121a16" : "#21382d");
  document.querySelectorAll(".theme-btn").forEach((b) => b.setAttribute("aria-pressed", String(dark)));
}

applyTheme();
document.addEventListener("DOMContentLoaded", applyTheme);
deviceDark.addEventListener("change", applyTheme);
addEventListener("storage", applyTheme); // the site is open in another tab
addEventListener("pageshow", applyTheme); // the visitor came back with the Back button
document.addEventListener("click", (e) => {
  if (!e.target.closest(".theme-btn")) return;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
  applyTheme();
  if (root.dataset.theme !== next) root.dataset.theme = next;
});
