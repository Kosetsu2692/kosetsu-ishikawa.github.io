const root = document.documentElement;
function setMode(mode) {
  root.dataset.mode = mode;
  document.getElementById("theme")?.setAttribute("aria-pressed", mode === "dark");
}
setMode(localStorage.getItem("mode") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
document.addEventListener("DOMContentLoaded", () => {
  setMode(root.dataset.mode);
  document.getElementById("theme").onclick = () => {
    setMode(root.dataset.mode === "dark" ? "light" : "dark");
    localStorage.setItem("mode", root.dataset.mode);
  };
  const button = document.getElementById("toggle");
  const menu = document.getElementById("pages");
  button.onclick = () => button.setAttribute("aria-expanded", menu.classList.toggle("open"));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("open")) {
      button.click();
      button.focus();
    }
  });
});
