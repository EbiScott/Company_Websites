const menu = document.querySelector(".menu");
const panel = document.getElementById("menu-panel");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menu && panel) {
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") === "true";
    menu.setAttribute("aria-expanded", String(!open));
    panel.hidden = open;
  });

  panel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.setAttribute("aria-expanded", "false");
      panel.hidden = true;
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      menu.setAttribute("aria-expanded", "false");
      panel.hidden = true;
      menu.focus();
    }
  });
}

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08 },
  );
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

document.querySelectorAll("[data-track-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = form.querySelector("input");
    const status = form.querySelector("[data-form-status]");
    const section = form.closest("section");
    const result = section ? section.querySelector("[data-waybill-result]") : null;
    const code = input ? input.value.trim().toUpperCase() : "";

    if (code.length < 6) {
      if (status) status.textContent = "Enter at least six characters, for example SAR-0812.";
      if (input) input.focus();
      return;
    }

    if (status) status.textContent = "";

    if (result) {
      const codeEl = result.querySelector("[data-waybill-code]");
      if (codeEl) codeEl.textContent = code;
      result.hidden = false;
      result.classList.remove("is-stamped");
      void result.offsetWidth;
      result.classList.add("is-stamped");
      const firstHeading = result.querySelector("h3, h2");
      if (firstHeading) {
        firstHeading.setAttribute("tabindex", "-1");
        firstHeading.focus({ preventScroll: true });
      }
      result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    }
  });
});

document.querySelectorAll("[data-quote-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = form.querySelector("[data-form-status]");
    if (!status) return;
    status.textContent = "Request recorded for this demonstration. No data has been sent.";
    form.reset();
  });
});
