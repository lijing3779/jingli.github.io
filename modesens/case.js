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

const symbol = (name) => '<svg aria-hidden="true" class="icon"><use href="#' + name + '"></use></svg>';
const wordmark = '<span class="msword">MODESENS</span>';
const partner = '<span class="nap">NET-A-PORTER</span>';
const check = '<span class="verified">' + symbol("yes") + "</span>";
const mark = '<img src="modesens/modesens.png" alt="">';
const storeNames = ["FARFETCH", "SSENSE", "Mytheresa", "Neiman Marcus"];
const pointer =
  '<svg class="pointer" viewBox="0 0 40 46" aria-hidden="true"><path d="M3 3 36 23 21 26 14 41Z" fill="#ec382a" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/></svg>';
function topRow(live, active) {
  const controls = live
    ? (active
        ? ""
        : '<button data-action="snooze" title="Snooze preview" aria-label="Snooze preview">' +
          symbol("clock") +
          "</button>") +
      '<button data-action="close" title="Close panel" aria-label="Close panel">' +
      symbol("close") +
      "</button>"
    : symbol("close");
  return '<div class="panel-top">' + wordmark + "<span>" + controls + "</span></div>";
}
function offer(stores, live) {
  const button = live ? "button" : "span";
  const action = live ? 'data-action="activate"' : "";
  return (
    '<div class="panel preview">' +
    topRow(live, false) +
    '<div class="partner">' +
    partner +
    "</div><strong>" +
    (stores ? "4 stores found" : "4 coupons found") +
    "</strong>" +
    '<div class="perks"><span>' +
    symbol(stores ? "coupon" : "shop") +
    (stores ? "4 coupons available" : "Available at 4 more stores") +
    "</span><span>" +
    symbol("shimmer") +
    "Earn up to 6x points back</span></div>" +
    "<" +
    button +
    ' class="activate" ' +
    action +
    ">" +
    (stores ? "Activate &amp; compare prices" : "Activate &amp; view coupons") +
    (live ? pointer : "") +
    "</" +
    button +
    "></div>"
  );
}
function storesTable() {
  const prices = ["2,786", "2,890", "3,250", "3,980"];
  return (
    '<div class="offers"><small>4 stores with this item</small>' +
    storeNames
      .map((name, i) => '<div class="merchant"><span>' + name + "</span><b>$" + prices[i] + "</b></div>")
      .join("") +
    "</div>"
  );
}
function couponsTable() {
  const offers = [
    "10% off select items",
    "15% off your first order",
    "Free standard shipping",
    "20% off selected styles",
  ];
  return (
    '<div class="offers"><small>4 sample offers</small>' +
    offers.map((str) => '<div class="coupon">' + symbol("coupon") + str + "</div>").join("") +
    "</div>"
  );
}
function activated(tab, saved, live) {
  const tabs = ["Coupons", "More Stores", "Wishlist"];
  const buttons = tabs
    .map((name, i) =>
      live
        ? '<button data-action="tab" data-tab="' +
          i +
          '" aria-pressed="' +
          (i === tab) +
          '">' +
          name +
          "</button>"
        : '<span class="' + (i === tab ? "chosen" : "") + '">' + name + "</span>",
    )
    .join("");
  const wishlist =
    '<div class="wish"><img alt="" src="modesens/joan-product.jpg"><b>KHAITE</b>Joan large leather tote<button class="wish-button" data-action="save" aria-pressed="' +
    saved +
    '">' +
    symbol("heart") +
    (saved ? "Saved to Wishlist" : "Save to Wishlist") +
    "</button></div>";
  return (
    '<div class="panel active">' +
    topRow(live, true) +
    '<div class="success">' +
    partner +
    "<strong>Points activated</strong>" +
    check +
    '</div><div class="views">' +
    buttons +
    "</div>" +
    (tab === 0 ? couponsTable() : tab === 1 ? storesTable() : wishlist) +
    "</div>"
  );
}

for (const example of document.querySelectorAll("[data-offer]")) {
  example.innerHTML = offer(example.dataset.offer === "stores", false);
}
document.querySelector("[data-phone-panel]").innerHTML = activated(1, false, false);

for (const demo of document.querySelectorAll("[data-demo]")) {
  const node = demo.querySelector("[data-mount]");
  const status = demo.querySelector("[data-status]");
  const initial = status.innerHTML;
  status.setAttribute("aria-live", "polite");
  let active = false,
    open = true,
    tab = 0,
    saved = false;
  function draw(focus) {
    const launcher =
      '<button class="launcher" aria-expanded="' +
      open +
      '" data-action="toggle" aria-label="' +
      (open ? "Minimize" : "Open") +
      ' ModeSens extension">' +
      mark +
      (active ? check : "") +
      "</button>";
    node.innerHTML = launcher + (open ? (active ? activated(tab, saved, true) : offer(false, true)) : "");
    node.classList.toggle("activated", active);
    if (focus) node.querySelector(focus)?.focus({ preventScroll: true });
    if (active && open && focus !== '[data-tab="0"]') node.querySelector(".panel").style.animation = "none";
  }
  demo.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    let focus = null;
    if (action === "activate") {
      active = true;
      status.textContent = "Points activated in this demo.";
      focus = '[data-tab="0"]';
    } else if (action === "tab") {
      tab = Number(button.dataset.tab);
      focus = '[data-tab="' + tab + '"]';
    } else if (action === "save") {
      saved = !saved;
      status.textContent = saved ? "Saved in this demo." : "Removed from this demo’s Wishlist.";
      focus = '[data-action="save"]';
    } else if (["toggle", "close", "snooze"].includes(action)) {
      open = action === "toggle" && !open;
      status.innerHTML = open
        ? active
          ? "Points activated in this demo."
          : initial
        : (action === "snooze" ? "Snoozed. " : "") + "Select the M icon to reopen.";
      focus = open ? (active ? '[data-tab="' + tab + '"]' : '[data-action="activate"]') : ".launcher";
    } else if (action === "reset") {
      active = false;
      open = true;
      tab = 0;
      saved = false;
      status.innerHTML = initial;
    }
    draw(e.detail === 0 ? focus : null);
  });
  demo.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) {
      node.querySelector('[data-action="close"]').click();
      node.querySelector(".launcher").focus({ preventScroll: true });
    }
  });
  draw();
}

const contents = document.querySelector(".contents");
const links = Array.from(contents.querySelectorAll("a"));
const sections = links.map((a) => document.querySelector(a.hash));
const progress = document.querySelector(".read-progress");
let current = -1;
function updatePage() {
  const total = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, scrollY / total)) + ")";
  let next = 0;
  sections.forEach((s, i) => {
    if (s.getBoundingClientRect().top < Math.max(135, innerHeight * 0.24)) next = i;
  });
  if (current === next) return;
  current = next;
  links.forEach((a, i) => {
    if (i === current) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
  if (contents.scrollWidth > contents.clientWidth) {
    const selected = links[current];
    contents.scrollLeft = selected.offsetLeft - (contents.clientWidth - selected.offsetWidth) / 2;
  }
}
window.addEventListener("scroll", updatePage, { passive: true });
window.addEventListener("resize", updatePage);
window.addEventListener("pageshow", updatePage);
updatePage();
