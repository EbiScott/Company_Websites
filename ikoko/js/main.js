(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const year = $("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = $(".menu");
  const menuPanel = $("#menu-panel");
  if (menuButton && menuPanel) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuPanel.hidden = true;
    };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!open));
      menuPanel.hidden = open;
    });
    $$("a", menuPanel).forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    document.addEventListener("click", (event) => {
      if (!menuPanel.hidden && !menuPanel.contains(event.target) && !menuButton.contains(event.target)) {
        closeMenu();
      }
    });
  }

  const revealItems = $$(".reveal");
  if (revealItems.length) {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealItems.forEach((item) => item.classList.add("is-in"));
    } else {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealItems.forEach((item) => observer.observe(item));
    }
  }

  const naira = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  });

  $$("[data-plate-builder]").forEach((builder) => {
    const ticket = $("[data-plate-ticket]", builder);
    const status = $("[data-plate-status]", builder);
    if (!ticket) return;

    const state = {};
    $$("[data-plate-group]", builder).forEach((group) => {
      const active = $("[aria-pressed='true']", group);
      if (active) state[group.dataset.plateGroup] = active;
      $$("[data-plate-choice]", group).forEach((button) => {
        button.addEventListener("click", () => {
          $$("[data-plate-choice]", group).forEach((choice) => {
            choice.setAttribute("aria-pressed", String(choice === button));
          });
          state[group.dataset.plateGroup] = button;
          updateTicket();
        });
      });
    });

    function updateTicket() {
      let total = 0;
      Object.entries(state).forEach(([group, button]) => {
        const value = $("[data-plate-" + group + "]", ticket);
        if (value) value.textContent = button.dataset.plateValue || "—";
        total += Number(button.dataset.platePrice || 0);
      });
      const totalNode = $("[data-plate-total]", ticket);
      if (totalNode) totalNode.textContent = naira.format(total);
      const note = $("[data-plate-note]", ticket);
      if (note) note.textContent = "Sample ticket. This kitchen is fictional; no order is placed.";
      ticket.classList.remove("is-stamped");
      void ticket.offsetWidth;
      ticket.classList.add("is-stamped");
      if (status) {
        const summary = Object.entries(state)
          .map(([group, button]) => group + ": " + button.dataset.plateValue)
          .join(". ");
        status.textContent = "Ticket updated. " + summary + ". Sample only.";
      }
    }

    updateTicket();
  });

  $$("[data-quote-form]").forEach((form) => {
    const status = $("[data-form-status]", form);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (status) {
        status.textContent = "Sample request noted. This form does not send or store anything.";
      }
    });
  });
})();
