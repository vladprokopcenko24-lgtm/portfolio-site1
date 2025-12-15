(function () {
  // ===== Helpers =====
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ===== Year in footer =====
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ===== Mobile menu =====
  const navToggle = document.querySelector("[data-nav-toggle]");
  const navMenu = document.querySelector("[data-nav-menu]");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const opened = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(opened));
    });

    // close on link click
    $$(".nav__link", navMenu).forEach((a) => {
      a.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ===== Theme toggle with LocalStorage =====
  const THEME_KEY = "portfolio_theme";
  const themeBtn = document.querySelector("[data-theme-toggle]");
  const themeIcon = document.querySelector("[data-theme-icon]");
  const themeLabel = document.querySelector("[data-theme-label]");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeIcon) themeIcon.textContent = theme === "light" ? "☀️" : "🌙";
    if (themeLabel) themeLabel.textContent = theme === "light" ? "Світла тема" : "Темна тема";
  }

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;

    // first run: use OS preference if available
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    return prefersLight ? "light" : "dark";
  }

  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  // ===== Contact form validation =====
  const form = document.querySelector("[data-contact-form]");
  if (form) {
    const status = document.querySelector("[data-form-status]");

    function setError(fieldName, message) {
      const err = document.querySelector(`[data-error-for="${fieldName}"]`);
      if (err) err.textContent = message || "";
    }

    function validate() {
      let ok = true;

      const name = form.elements["name"]?.value.trim() || "";
      const email = form.elements["email"]?.value.trim() || "";
      const message = form.elements["message"]?.value.trim() || "";

      setError("name", "");
      setError("email", "");
      setError("message", "");

      if (name.length < 2) {
        setError("name", "Ім’я має містити щонайменше 2 символи.");
        ok = false;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(email)) {
        setError("email", "Введіть коректний email (наприклад, name@example.com).");
        ok = false;
      }

      if (message.length < 10) {
        setError("message", "Повідомлення має містити щонайменше 10 символів.");
        ok = false;
      }

      return ok;
    }

    // Validate on input
    ["name", "email", "message"].forEach((field) => {
      form.elements[field]?.addEventListener("input", () => validate());
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const ok = validate();
      if (!ok) {
        if (status) status.textContent = "Будь ласка, виправте помилки у формі.";
        return;
      }

      // Demo send (no backend)
      if (status) status.textContent = "Повідомлення перевірено та підготовлено до відправлення (демо без сервера).";
      form.reset();
      ["name", "email", "message"].forEach((f) => setError(f, ""));
    });
  }

  // ===== Projects filter + search =====
  const projectsRoot = document.querySelector("[data-projects]");
  const searchInput = document.querySelector("[data-project-search]");
  const filterSelect = document.querySelector("[data-project-filter]");
  const emptyHint = document.querySelector("[data-projects-empty]");

  function updateProjectsView() {
    if (!projectsRoot) return;
    const cards = $$(".project", projectsRoot);

    const q = (searchInput?.value || "").trim().toLowerCase();
    const filter = filterSelect?.value || "all";

    let visibleCount = 0;

    cards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const tags = (card.getAttribute("data-tags") || "").toLowerCase();

      const matchesSearch = q === "" || text.includes(q);
      const matchesFilter = filter === "all" || tags.includes(filter);

      const show = matchesSearch && matchesFilter;
      card.style.display = show ? "" : "none";
      if (show) visibleCount++;
    });

    if (emptyHint) emptyHint.hidden = visibleCount !== 0;
  }

  if (projectsRoot) {
    searchInput?.addEventListener("input", updateProjectsView);
    filterSelect?.addEventListener("change", updateProjectsView);
    updateProjectsView();
  }
})();