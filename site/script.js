document.documentElement.classList.add("js");

const menu = document.getElementById("menu");
const nav = document.getElementById("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));

document.getElementById("year").textContent = new Date().getFullYear();

// version.txt is created by the GitHub Actions workflow.
fetch("version.txt", { cache: "no-store" })
  .then((r) => (r.ok ? r.text() : Promise.reject()))
  .then((v) => { document.getElementById("build").textContent = v.trim(); })
  .catch(() => { document.getElementById("build").textContent = "local preview"; });
