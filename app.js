/* Yogesh Champ — Interactive Site Controls */
(function () {
  "use strict";

  const header = document.querySelector(".site-header");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const backToTop = document.getElementById("backToTop");

  // Toast helper
  let toastTimer;
  function showToast(msg) {
    let el = document.getElementById("siteToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "siteToast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  // Mobile navigation drawer
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Sticky header scroll state + back-to-top + scroll-spy
  const spySections = Array.from(document.querySelectorAll("section[id]"));
  const spyLinks = navLinks ? Array.from(navLinks.querySelectorAll('a[href^="#"]')) : [];

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 24);
    if (backToTop) backToTop.classList.toggle("show", y > 380);

    if (spySections.length && spyLinks.length) {
      let currentId = spySections[0].id;
      for (const sec of spySections) {
        if (sec.offsetTop - 130 <= y) currentId = sec.id;
      }
      spyLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
      });
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Reveal on scroll with instant fallback
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Copyable handles / commands
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied ${value}`);
      } catch {
        const tmp = document.createElement("textarea");
        tmp.value = value;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        tmp.remove();
        showToast(`Copied ${value}`);
      }
    });
  });

  // Project filter buttons on index.html
  const projectFilterBtns = document.querySelectorAll("[data-project-filter]");
  const projectCards = document.querySelectorAll("#projectGrid [data-category]");
  const projectCountEl = document.getElementById("projectCount");

  if (projectFilterBtns.length && projectCards.length) {
    projectFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-project-filter");
        projectFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        let shown = 0;
        projectCards.forEach((card) => {
          const cats = (card.getAttribute("data-category") || "").split(/\s+/);
          const match = filter === "all" || cats.includes(filter);
          card.classList.toggle("is-hidden", !match);
          if (match) shown++;
        });
        if (projectCountEl) {
          projectCountEl.textContent = `${shown} project${shown === 1 ? "" : "s"}`;
        }
      });
    });
  }

  // ROM History search + role/device filters on rom-history.html
  const romSearch = document.getElementById("romSearch");
  const romFilterBtns = document.querySelectorAll("[data-rom-filter]");
  const romCards = document.querySelectorAll("[data-rom-card]");
  const romCountEl = document.getElementById("romCount");
  const romEmptyEl = document.getElementById("romEmpty");
  const romResetBtn = document.getElementById("romReset");

  if (romCards.length) {
    let activeFilter = "all";

    function applyRomFilters() {
      const q = (romSearch ? romSearch.value : "").trim().toLowerCase();
      let shown = 0;
      const sectionVisibleCount = {};

      romCards.forEach((card) => {
        const role = card.getAttribute("data-role") || "";
        const device = card.getAttribute("data-device") || "";
        const text = card.textContent.toLowerCase();

        const filterMatch =
          activeFilter === "all" ||
          role === activeFilter ||
          device === activeFilter;
        const queryMatch = !q || text.includes(q);
        const visible = filterMatch && queryMatch;

        card.classList.toggle("is-hidden", !visible);
        if (visible) {
          shown++;
          sectionVisibleCount[device] = (sectionVisibleCount[device] || 0) + 1;
        }
      });

      document.querySelectorAll("[data-device-section]").forEach((sec) => {
        const dev = sec.getAttribute("data-device-section");
        sec.classList.toggle("is-hidden", !sectionVisibleCount[dev]);
      });

      if (romCountEl) {
        romCountEl.textContent = `Showing ${shown} of ${romCards.length} ROMs`;
      }
      if (romEmptyEl) {
        romEmptyEl.classList.toggle("is-hidden", shown > 0);
      }
    }

    romFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-rom-filter") || "all";
        romFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        applyRomFilters();
      });
    });

    if (romSearch) {
      romSearch.addEventListener("input", applyRomFilters);
    }

    if (romResetBtn) {
      romResetBtn.addEventListener("click", () => {
        activeFilter = "all";
        if (romSearch) romSearch.value = "";
        romFilterBtns.forEach((b) =>
          b.classList.toggle("active", b.getAttribute("data-rom-filter") === "all")
        );
        applyRomFilters();
      });
    }

    applyRomFilters();
  }
})();
