(() => {
  const views = ["More Stores", "Coupons", "Save to Wishlist"];
  const shops = [
    ["Macy’s", 95, true],
    ["Mytheresa", 175, false],
    ["Farfetch", 113, true],
    ["SSENSE", 175, true],
  ];
  const offers = [
    ["MODESENS10", "10% off", "sitewide"],
    ["MODESENS15", "$15 off", "orders $300+"],
    ["WELCOME20", "20% off", "your first order"],
  ];
  const colors = ["white", "cream", "off white"];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const icon = (name) => `<svg aria-hidden="true" class="icon"><use href="#${name}"/></svg>`;

  for (const demo of document.querySelectorAll("[data-demo]")) {
    const mount = demo.querySelector("[data-mount]");
    const status = demo.querySelector("[data-status]");
    const toolbar = demo.querySelector('[data-action="toolbar"]');
    const initial = status.textContent;
    const id = demo.id;
    const storageKey = "modesens-demo-snooze-" + id;
    let active = false,
      open = true,
      tab = 0,
      snoozeUntil = null,
      timer;
    const saved = new Set();
    status.setAttribute("role", "status");
    const focus = (selector) => demo.querySelector(selector)?.focus({ preventScroll: true });

    function controls() {
      return `<div class="ms-tools">
        <button type="button" data-action="settings" aria-label="Snooze" title="Snooze" aria-expanded="false" aria-controls="${id}-snooze">${icon("snooze-gear")}</button>
        <div class="ms-snooze" id="${id}-snooze" role="group" aria-label="Snooze options" hidden>
          <button type="button" data-action="snooze" data-duration="30">Hide for 30 minutes</button>
          <button type="button" data-action="snooze" data-duration="session">Hide for this shopping session</button>
        </div>
        <button type="button" data-action="close" aria-label="Close panel">${icon("close")}</button>
      </div>`;
    }

    function fullPanel() {
      const stores = shops
        .map(
          ([name, price, available], i) => `
        <button type="button" class="ms-item" data-action="shop" data-index="${i}">
          <span class="ms-thumb"></span>
          <span>${name}${available ? `<span class="ms-size">${icon("yes")}Available in your size</span>` : ""}</span>
          <span class="ms-price">$${price}</span>
        </button>`,
        )
        .join("");
      const coupons =
        offers
          .map(
            ([code, amount, condition], i) => `
        <div class="ms-ticket">
          <span><span class="ms-discount">${amount}</span> ${condition}. Code<br>${code}</span>
          <button type="button" data-action="copy" data-index="${i}" aria-label="Copy code ${code} for ${amount} ${condition}">Copy code</button>
        </div>`,
          )
          .join("") +
        `<div class="ms-ticket"><span>Free shipping and returns on all orders</span>
          <button type="button" data-action="shop">Shop now</button></div>`;
      const wishlist = colors
        .map(
          (color, i) => `
        <button type="button" class="ms-item" data-action="save" data-index="${i}" aria-label="Varley fleece top, ${color}, Wishlist" aria-pressed="${saved.has(i)}">
          <span class="ms-thumb ${color.replace(" ", "-")}"></span>
          <span><span class="ms-designer">Varley</span>Fleece top ${color}</span>${icon("heart")}
        </button>`,
        )
        .join("");
      const lists = [stores, coupons, wishlist];
      return `<div class="ms-full-top"><span class="ms-logo" role="img" aria-label="ModeSens"></span>${controls()}</div>
        <div class="ms-points">
          <span class="ms-fwrd" role="img" aria-label="FWRD"></span>
          <div>Points activated<button type="button" data-action="info" aria-label="Learn more about earning points">Learn more</button></div>
          ${icon("yes")}
        </div>
        <div class="ms-tabs" role="tablist" aria-label="Shopping tools">
          ${views.map((name, i) => `<button type="button" role="tab" data-action="tab" data-index="${i}" id="${id}-tab-${i}" aria-controls="${id}-group-${i}" aria-selected="${tab === i}" tabindex="${tab === i ? 0 : -1}">${name}</button>`).join("")}
        </div>
        <div class="ms-scroll">
          ${views
            .map(
              (
                name,
                i,
              ) => `<div class="ms-group" role="tabpanel" aria-labelledby="${id}-tab-${i}" id="${id}-group-${i}">
            <div class="ms-heading">${name}</div>
            ${i === 0 ? '<div class="ms-count">3 stores have your size</div>' : ""}
            ${lists[i]}
          </div>`,
            )
            .join("")}
        </div>`;
    }

    function preview() {
      return `<img class="ms-art" src="modesens/demo/preview.png" alt="FWRD. 4 coupons found. Available at 4 more stores. Earn points back." draggable="false">
        ${controls()}
        <button type="button" class="ms-target" data-action="activate" aria-label="Activate &amp; View Coupons"></button>`;
    }

    function draw(keyboard = false, confirming = false) {
      toolbar?.setAttribute("aria-expanded", open);
      mount.classList.toggle("ms-expanded", active);
      mount.classList.toggle("ms-collapsed", !open);
      if (!open) {
        const invitation = snoozeUntil || active ? "Reopen ModeSens" : "Activate &amp; view 4 coupons";
        mount.innerHTML = `<button type="button" class="ms-mini" data-action="launch" aria-label="${invitation}"><img src="modesens/modesens.png" alt=""><span>${invitation}</span></button>`;
        if (keyboard) focus(".ms-mini");
        return;
      }
      mount.innerHTML = `<div class="ms-frame ${active ? "ms-full" : "ms-preview"}${confirming && !reduced.matches ? " ms-confirm" : ""}">${active ? fullPanel() : preview()}</div>`;
      if (active) setupTabs();
      if (keyboard) focus(active ? '[aria-selected="true"]' : '[data-action="activate"]');
    }

    // The Figma component has a fixed header and three sections in one scrolling panel.
    function setupTabs() {
      const scroller = mount.querySelector(".ms-scroll");
      const groups = Array.from(scroller.children);
      const tabs = Array.from(mount.querySelectorAll('[role="tab"]'));
      function select(i) {
        tab = i;
        tabs.forEach((button, k) => {
          button.setAttribute("aria-selected", i === k);
          button.tabIndex = i === k ? 0 : -1;
        });
        groups.forEach((group, k) => {
          group.querySelectorAll("button").forEach((button) => (button.tabIndex = k < i ? -1 : 0));
        });
      }
      function jump(i) {
        select(i);
        scroller.scrollTop = groups[i].offsetTop;
      }
      tabs.forEach((button, i) => {
        button.addEventListener("click", () => jump(i));
        button.addEventListener("keydown", (e) => {
          const next = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          jump(next);
          tabs[next].focus({ preventScroll: true });
        });
      });
      scroller.addEventListener(
        "scroll",
        () => {
          if (!scroller.isConnected) return;
          // Centering a card or focusing a control can put the heading just below the top.
          const marker = scroller.scrollTop + scroller.clientHeight * 0.32;
          const i = groups.reduce((found, group, k) => (marker >= group.offsetTop ? k : found), 0);
          if (i !== tab) select(i);
        },
        { passive: true },
      );
      jump(tab);
    }

    function setMenu(show, keyboard = false) {
      const menu = mount.querySelector(".ms-snooze");
      if (!menu) return;
      menu.hidden = !show;
      const trigger = mount.querySelector('[data-action="settings"]');
      trigger.setAttribute("aria-expanded", show);
      if (keyboard) (show ? menu.querySelector("button") : trigger).focus({ preventScroll: true });
    }
    function clearSnooze() {
      clearTimeout(timer);
      snoozeUntil = null;
      try {
        sessionStorage.removeItem(storageKey);
      } catch {}
    }
    function minimize(keyboard, until = null) {
      open = false;
      snoozeUntil = until;
      if (until) {
        try {
          sessionStorage.setItem(storageKey, JSON.stringify({ until, active, tab, saved: [...saved] }));
        } catch {}
        if (until !== "session") {
          timer = setTimeout(
            () => {
              clearSnooze();
              open = true;
              status.textContent = active ? "Points activated · Demo only" : initial;
              draw();
            },
            Math.max(0, until - Date.now()),
          );
        }
      }
      status.textContent =
        until === "session"
          ? "Hidden for this shopping session."
          : until
            ? "Hidden for 30 minutes."
            : "Select M to reopen.";
      draw(keyboard);
    }
    function dismiss(restore = true) {
      const popup = mount.querySelector(".ms-message");
      if (!popup) return false;
      const trigger = popup.dataset.trigger;
      popup.remove();
      mount.querySelector(".ms-frame").inert = false;
      if (restore) focus(trigger);
      return true;
    }
    function message(target, title, description, extra = "") {
      const box = document.createElement("div");
      box.className = "ms-message";
      box.dataset.trigger =
        '[data-action="' +
        target.dataset.action +
        '"]' +
        (target.hasAttribute("data-index") ? '[data-index="' + target.dataset.index + '"]' : "");
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-label", title);
      box.innerHTML =
        '<button type="button" data-action="back" aria-label="Dismiss message">×</button>' +
        "<strong>" +
        title +
        "</strong><div>" +
        description +
        "</div>" +
        extra;
      mount.append(box);
      box.querySelector("button").focus({ preventScroll: true });
      mount.querySelector(".ms-frame").inert = true;
      const input = box.querySelector("input");
      if (input) {
        input.focus({ preventScroll: true });
        input.select();
      }
    }
    async function copy(target) {
      const code = offers[target.dataset.index][0];
      try {
        await navigator.clipboard.writeText(code);
        if (!target.isConnected) return;
        target.textContent = "COPIED ✓";
        status.textContent = code + " copied.";
        setTimeout(() => {
          target.textContent = "Copy code";
        }, 1800);
      } catch {
        if (target.isConnected)
          message(
            target,
            "Copy coupon code",
            "Select the code to copy it manually.",
            '<input readonly aria-label="Coupon code" value="' + code + '">',
          );
      }
    }
    document.addEventListener("pointerdown", (event) => {
      if (!mount.querySelector(".ms-tools")?.contains(event.target)) setMenu(false);
    });
    demo.addEventListener("focusout", (event) => {
      if (
        event.relatedTarget &&
        event.target.closest(".ms-tools") &&
        !event.target.closest(".ms-tools").contains(event.relatedTarget)
      )
        setMenu(false);
      if (
        event.target.closest(".ms-message") &&
        event.relatedTarget &&
        !event.relatedTarget.closest(".ms-message")
      )
        dismiss(false);
    });
    demo.addEventListener("click", (event) => {
      const target = event.target.closest("button[data-action]");
      if (!target) {
        if (!event.target.closest(".ms-message")) dismiss(false);
        return;
      }
      const keyboard = event.detail === 0;
      const { action, index, duration } = target.dataset;
      const i = Number(index);
      if (action === "back") return void dismiss();
      if (dismiss(false) && !["reset", "toolbar"].includes(action)) return;
      if (action === "settings") {
        setMenu(mount.querySelector(".ms-snooze").hidden, keyboard);
        return;
      }
      setMenu(false);
      if (action === "reset") {
        clearSnooze();
        open = true;
        active = false;
        tab = 0;
        saved.clear();
        status.textContent = initial;
        draw(keyboard);
      } else if (action === "snooze") {
        minimize(keyboard, duration === "session" ? "session" : Date.now() + 30 * 60 * 1000);
      } else if (action === "close" || (action === "toolbar" && open)) {
        minimize(keyboard);
      } else if (["activate", "launch", "toolbar"].includes(action)) {
        const wasActive = active;
        if (action !== "toolbar" && !snoozeUntil) active = true;
        clearSnooze();
        open = true;
        status.textContent = active ? "Points activated · Demo only" : initial;
        draw(keyboard, active && !wasActive);
      } else if (action === "info") {
        message(
          target,
          "Points activated",
          "Once activated, eligible purchases earn ModeSens points. This demo doesn’t track purchases or award points.",
        );
      } else if (action === "save") {
        if (saved.has(i)) saved.delete(i);
        else saved.add(i);
        target.setAttribute("aria-pressed", saved.has(i));
        status.textContent = saved.size ? saved.size + " saved to Wishlist" : "Removed from Wishlist";
      } else if (action === "copy") {
        copy(target);
      } else if (action === "shop") {
        const title = index === undefined ? "FWRD" : shops[i][0] + " · $" + shops[i][1];
        const detail =
          index === undefined
            ? "Free shipping and returns on all orders."
            : shops[i][2]
              ? "Available in your size."
              : "Your size is unavailable.";
        message(
          target,
          title,
          detail + " In the extension, this opens the store. This sample keeps you in the demo.",
        );
      }
    });
    demo.addEventListener("keydown", (event) => {
      if (!open) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (!mount.querySelector(".ms-snooze").hidden) setMenu(false, true);
        else if (!dismiss()) minimize(true);
      }
      if (event.target.closest(".ms-snooze") && ["ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        const other = event.target.nextElementSibling || event.target.previousElementSibling;
        other?.focus({ preventScroll: true });
      }
    });
    let stored;
    try {
      stored = JSON.parse(sessionStorage.getItem(storageKey));
    } catch {}
    if (stored && (stored.until === "session" || stored.until > Date.now())) {
      active = !!stored.active;
      tab = [0, 1, 2].includes(stored.tab) ? stored.tab : 0;
      if (Array.isArray(stored.saved)) stored.saved.forEach((i) => saved.add(i));
      minimize(false, stored.until);
    } else draw();
  }
})();
