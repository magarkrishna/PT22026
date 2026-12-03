const root = document.documentElement;
const toggleButton = document.getElementById("themeToggle");

function readSavedTheme() {
  try {
    return localStorage.getItem("resume-theme");
  } catch (error) {
    return null;
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";

  root.setAttribute("data-theme", isDark ? "dark" : "light");

  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  toggleButton.setAttribute("aria-label", label);
  toggleButton.setAttribute("aria-pressed", String(isDark));
  toggleButton.setAttribute("title", label);
}

function saveTheme(theme) {
  try {
    localStorage.setItem("resume-theme", theme);
  } catch (error) {
  
  }
}


applyTheme(savedTheme === "dark" ? "dark" : "light");

toggleButton.addEventListener("click", function () {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";

  applyTheme(nextTheme);
  saveTheme(nextTheme);
});
