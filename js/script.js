// Modal detail item dibuka/ditutup oleh Bootstrap Modal lewat Data API
// (data-bs-toggle="modal", data-bs-target, data-bs-dismiss="modal").

// Fokus ke input pencarian setelah panel search (Bootstrap collapse) terbuka
const searchForm = document.querySelector("#searchForm");
if (searchForm) {
  searchForm.addEventListener("shown.bs.collapse", () => {
    const searchBox = document.querySelector("#search-box");
    if (searchBox) searchBox.focus();
  });
}

// Tutup menu navigasi mobile setelah link diklik
document.querySelectorAll("#mainNav .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    const mainNav = document.querySelector("#mainNav");
    if (
      mainNav &&
      mainNav.classList.contains("show") &&
      typeof bootstrap !== "undefined"
    ) {
      bootstrap.Collapse.getOrCreateInstance(mainNav).hide();
    }
  });
});

// Tutup panel search saat klik di luar searchForm / tombol search
const searchButton = document.querySelector("#search-button");
document.addEventListener("click", (e) => {
  if (!searchForm || !searchForm.classList.contains("show")) return;
  if (
    searchForm.contains(e.target) ||
    (searchButton && searchButton.contains(e.target))
  ) {
    return;
  }
  if (typeof bootstrap !== "undefined") {
    bootstrap.Collapse.getOrCreateInstance(searchForm).hide();
  }
});

// Tutup menu navigasi mobile saat klik di luar mainNav / tombol hamburger
const mainNavEl = document.querySelector("#mainNav");
const hamburgerButton = document.querySelector("#hamburger-menu");
const isMobileNav = window.matchMedia("(max-width: 991.98px)");
document.addEventListener("click", (e) => {
  if (!mainNavEl || !mainNavEl.classList.contains("show")) return;
  if (!isMobileNav.matches) return;
  if (
    mainNavEl.contains(e.target) ||
    (hamburgerButton && hamburgerButton.contains(e.target))
  ) {
    return;
  }
  if (typeof bootstrap !== "undefined") {
    bootstrap.Collapse.getOrCreateInstance(mainNavEl).hide();
  }
});
