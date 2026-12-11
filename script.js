/* ============================================================
   PORTFOLIO — client-side interactions
   ------------------------------------------------------------
   Seturut prinsip clean code:
   - Satu file dipecah per fitur, tiap fitur punya init() sendiri
     yang dipanggil sekali dari boot() di bagian bawah.
   - Angka ajaib diganti konstanta bernama.
   - Duplikasi (icon menu, penulisan aria, query DOM) dikeluarkan
     jadi helper sekali pakai.
   - Kode mati (tidak pernah dipakai CSS/HTML) dihapus.
   ============================================================ */

(function () {
  "use strict";

  /* ---------- DOM helpers ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) =>
    Array.from(scope.querySelectorAll(selector));

  /* ---------- Konstanta ---------- */
  const MENU_ICON_OPEN = "✕";
  const MENU_ICON_CLOSED = "☰";
  /** Jarak dari atas viewport yang menentukan section mana punya link aktif. */
  const NAV_ACTIVE_OFFSET = 150;
  /** Jarak dari bawah viewport sebelum elemen mulai animasi reveal. */
  const REVEAL_OFFSET = 100;
  /** Posisi scroll (px) tombol "back to top" mulai muncul. */
  const BACK_TO_TOP_THRESHOLD = 500;
  /** Elemen yang mendapat animasi reveal saat di-scroll. */
  const REVEAL_SELECTOR = [
    ".section-header",
    ".about-text",
    ".skills-marquee",
    ".timeline-item",
    ".project-card",
  ].join(", ");

  /* ============================================================
     1. NAVIGASI — dropdown mobile + link aktif saat scroll
     ============================================================ */
  const menuToggle = $(".menu-toggle");
  const navMenu = $(".nav-menu");
  const navLinks = $$(".nav-link");
  const sections = $$("section[id]");

  /** Satu-satunya tempat mengubah state dropdown, dipakai oleh semua pemanggil. */
  function setMenuOpen(isOpen) {
    if (!menuToggle || !navMenu) return;
    navMenu.classList.toggle("active", isOpen);
    menuToggle.textContent = isOpen ? MENU_ICON_OPEN : MENU_ICON_CLOSED;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  }

  function updateActiveNavigation() {
    const scrollPosition = window.scrollY + NAV_ACTIVE_OFFSET;
    const currentSection = sections.find(
      (section) =>
        scrollPosition >= section.offsetTop &&
        scrollPosition < section.offsetTop + section.offsetHeight
    );
    const currentHref = currentSection ? `#${currentSection.id}` : null;

    navLinks.forEach((link) => {
      link.classList.toggle(
        "active",
        currentHref !== null && link.getAttribute("href") === currentHref
      );
    });
  }

  function initNavigation() {
    if (menuToggle && navMenu) {
      menuToggle.addEventListener("click", () =>
        setMenuOpen(!navMenu.classList.contains("active"))
      );
    }

    navLinks.forEach((link) =>
      link.addEventListener("click", () => setMenuOpen(false))
    );

    window.addEventListener("scroll", updateActiveNavigation, {
      passive: true,
    });
  }

  /* ============================================================
     2. MARQUEE SKILLS — gandakan daftar untuk loop tanpa jeda
     ============================================================ */
  function initSkillsMarquee() {
    const marquee = $(".skills-marquee");
    if (!marquee) return;

    const track = $(".skills-track", marquee);
    if (!track) return;

    const firstGroup = $(".skills-track-group", track);
    if (!firstGroup) return;

    const repeatedGroup = firstGroup.cloneNode(true);
    repeatedGroup.setAttribute("aria-hidden", "true");
    track.append(repeatedGroup);
    track.classList.add("is-animated");
    marquee.classList.add("is-animated");
  }

  /* ============================================================
     3. ANIMASI REVEAL — elemen muncul bertahap saat di-scroll
     ============================================================ */
  function applyRevealDelays(selector) {
    $$(selector).forEach((element, index) => {
      element.classList.add(`reveal-delay-${index + 1}`);
    });
  }

  function initRevealAnimations() {
    const revealElements = $$(REVEAL_SELECTOR);

    revealElements.forEach((element) => element.classList.add("js-reveal"));
    applyRevealDelays(".project-card");

    const revealVisibleElements = () => {
      const threshold = window.innerHeight - REVEAL_OFFSET;
      revealElements.forEach((element) => {
        if (element.getBoundingClientRect().top < threshold) {
          element.classList.add("is-visible");
        }
      });
    };

    window.addEventListener("scroll", revealVisibleElements, {
      passive: true,
    });
    window.addEventListener("load", revealVisibleElements);
  }

  /* ============================================================
     4. TOMBOL KEMBALI KE ATAS
     ============================================================ */
  function initBackToTop() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "back-to-top";
    button.textContent = "↑";
    button.setAttribute("aria-label", "Back to top");
    button.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" })
    );
    document.body.appendChild(button);

    window.addEventListener(
      "scroll",
      () =>
        button.classList.toggle(
          "is-visible",
          window.scrollY > BACK_TO_TOP_THRESHOLD
        ),
      { passive: true }
    );
  }

  /* ============================================================
     5. GAMBAR PROYEK — tampilkan placeholder bila file tidak ada
     ============================================================ */
  function initImageFallback() {
    $$(".project-image img").forEach((image) => {
      image.addEventListener("error", () =>
        image.parentElement.classList.add("image-error")
      );
    });
  }

  /* ============================================================
     BOOT
     ============================================================ */
  function boot() {
    initNavigation();
    initSkillsMarquee();
    initRevealAnimations();
    initBackToTop();
    initImageFallback();
  }

  boot();
})();
