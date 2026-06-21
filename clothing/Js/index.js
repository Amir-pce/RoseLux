// RoseLux responsive navigation
// RTL friendly, accessible, and mobile-first
(function () {
  // Support both default and custom markup
  const nav =
    document.getElementById("luxNav") ||
    document.getElementById("primary-navigation") ||
    document.querySelector(".lux-nav");
  const menuToggle = document.querySelector(".menu-toggle");
  const submenuToggles = Array.from(
    document.querySelectorAll(".submenu-toggle"),
  );

  const mql = window.matchMedia("(max-width: 1024px)");
  const isMobile = () => mql.matches;

  function setExpanded(el, value) {
    if (!el) return;
    el.setAttribute("aria-expanded", String(value));
  }

  function closeAllSubmenus(exceptLi) {
    document
      .querySelectorAll(".has-dropdown.open, .has-mega.open")
      .forEach((li) => {
        if (exceptLi && li === exceptLi) return;
        li.classList.remove("open");
        const btn = li.querySelector(".submenu-toggle");
        setExpanded(btn, false);
      });
  }

  function closeNav() {
    nav.classList.remove("open", "show");
    document.body.classList.remove("nav-open");
    if (menuToggle) {
      menuToggle.classList.remove("is-active");
      setExpanded(menuToggle, false);
    }
    closeAllSubmenus();
  }

  function openNav() {
    nav.classList.add("open", "show");
    document.body.classList.add("nav-open");
    if (menuToggle) {
      menuToggle.classList.add("is-active");
      setExpanded(menuToggle, true);
    }
  }

  // Main hamburger toggle
  if (menuToggle) {
    setExpanded(menuToggle, false);
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !nav.classList.contains("open");
      if (willOpen) openNav();
      else closeNav();
    });
  }

  // Submenu toggles (mobile accordion)
  submenuToggles.forEach((btn) => {
    setExpanded(btn, false);
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const li = btn.closest(".has-dropdown, .has-mega");
      if (!li) return;
      const willOpen = !li.classList.contains("open");
      if (isMobile()) closeAllSubmenus(li);
      li.classList.toggle("open", willOpen);
      setExpanded(btn, willOpen);
    });
  });

  // Allow tapping on parent link to toggle submenu on mobile
  const parentLinks = document.querySelectorAll(
    ".has-dropdown > a, .has-mega > a",
  );
  parentLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      if (!isMobile()) return; // normal navigation on desktop
      const li = link.closest(".has-dropdown, .has-mega");
      if (!li) return;
      const btn = li.querySelector(".submenu-toggle");
      if (btn) {
        e.preventDefault();
        btn.click();
      } else {
        e.preventDefault();
        const willOpen =
          !li.classList.contains("open") && !li.classList.contains("active");
        closeAllSubmenus(li);
        li.classList.toggle("open", willOpen);
        li.classList.toggle("active", willOpen);
      }
    });
  });

  // Click outside to close (mobile)
  document.addEventListener("click", (e) => {
    if (!isMobile()) return;
    const target = e.target;
    if (!nav.contains(target) && !menuToggle.contains(target)) {
      closeNav();
    }
  });

  // Escape key to close menus
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (isMobile()) {
        closeNav();
      } else {
        closeAllSubmenus();
      }
    }
  });

  // Reset state on breakpoint change
  mql.addEventListener("change", () => {
    closeAllSubmenus();
    if (!isMobile()) {
      // ensure mobile panel is closed on desktop
      nav.classList.remove("open", "show");
      if (menuToggle) {
        menuToggle.classList.remove("is-active");
        setExpanded(menuToggle, false);
      }
    }
  });
})();
