const header = document.querySelector(".nav");
const menu = header.querySelector(".menu");

function setMenuOpen(open) {
  header.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenuOpen(!header.classList.contains("open")));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) setMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("open")) {
    setMenuOpen(false);
    menu.focus();
  }
});

const filters = document.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll(".card[data-type]");
for (const button of filters) {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    for (const option of filters) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    for (const project of projects) {
      project.hidden = filter !== "All" && !project.dataset.type.split(" ").includes(filter);
    }
  });
}
