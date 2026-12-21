(() => {
  const header = document.querySelector(".portfolio-header");
  const menu = header.querySelector(".menu");
  const isOpen = () => menu.getAttribute("aria-expanded") === "true";
  const close = () => menu.setAttribute("aria-expanded", "false");

  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(!isOpen()));
  });
  document.addEventListener("click", (event) => {
    if (isOpen() && !menu.contains(event.target)) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      close();
      menu.focus();
    }
  });
  header.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) close();
  });
  window.matchMedia("(max-width: 700px)").addEventListener("change", close);
  window.addEventListener("pageshow", close);
})();
