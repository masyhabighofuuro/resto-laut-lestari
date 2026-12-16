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

// =====================================================
// Highlighter pencarian global
// Menandai semua teks yang cocok di halaman (bukan hanya menu).
// =====================================================
const HIGHLIGHT_CLASS = "search-highlight";
const ALPINE_TEXT_SELECTOR = "[x-text]";
const SKIP_SELECTOR =
  "script, style, noscript, textarea, input, select, option, svg, #searchForm, .visually-hidden";

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const clearHighlights = () => {
  document.querySelectorAll(`mark.${HIGHLIGHT_CLASS}`).forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
  document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach((el) => {
    el.classList.remove(HIGHLIGHT_CLASS, "is-active");
  });
};

const isVisible = (el) => el.getClientRects().length > 0;

// Mengembalikan daftar elemen yang ditandai, atau null jika query kosong
const highlightText = (query) => {
  clearHighlights();
  const term = query.trim();
  if (!term) return null;

  const regex = new RegExp(escapeRegExp(term), "gi");
  const hits = [];

  // 1. Elemen x-text (dikelola Alpine): cukup beri class, jangan ubah text node
  //    supaya reaktivitas Alpine (keranjang, harga) tidak rusak.
  document.querySelectorAll(ALPINE_TEXT_SELECTOR).forEach((el) => {
    regex.lastIndex = 0;
    if (!regex.test(el.textContent)) return;
    el.classList.add(HIGHLIGHT_CLASS);
    hits.push(el);
  });

  // 2. Text node lain di seluruh body: bungkus bagian yang cocok dengan <mark>
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (
          !parent ||
          parent.closest(SKIP_SELECTOR) ||
          parent.closest(ALPINE_TEXT_SELECTOR)
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    }
  );
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach((node) => {
    const text = node.nodeValue;
    regex.lastIndex = 0;
    if (!regex.test(text)) return;
    regex.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        fragment.append(text.slice(lastIndex, match.index));
      }
      const mark = document.createElement("mark");
      mark.className = HIGHLIGHT_CLASS;
      mark.textContent = match[0];
      fragment.append(mark);
      hits.push(mark);
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) fragment.append(text.slice(lastIndex));
    node.parentNode.replaceChild(fragment, node);
  });

  return hits;
};

// Daftar hit yang terlihat, urut sesuai posisi di halaman
const getVisibleHits = (hits) => {
  if (!hits || !hits.length) return [];
  return [...hits]
    .sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    )
    .filter((el) => isVisible(el));
};

const scrollToHit = (hit) => {
  if (!hit) return;
  const rect = hit.getBoundingClientRect();
  // Jangan scroll kalau hit sudah terlihat di layar
  if (rect.top >= 0 && rect.bottom <= window.innerHeight) return;
  hit.scrollIntoView({ behavior: "smooth", block: "center" });
};

// Navigasi hasil pencarian dengan tombol panah (ArrowDown / ArrowUp)
let visibleHits = [];
let activeHitIndex = -1;
const searchCounterEl = document.querySelector("#search-counter");
const searchPrevBtn = document.querySelector("#search-prev");
const searchNextBtn = document.querySelector("#search-next");

// Perbarui indikator hasil & status tombol di bar searchForm
const updateSearchNav = () => {
  if (searchCounterEl) {
    searchCounterEl.textContent = `${activeHitIndex + 1}/${visibleHits.length}`;
  }
  const noHits = visibleHits.length === 0;
  if (searchPrevBtn) searchPrevBtn.disabled = noHits;
  if (searchNextBtn) searchNextBtn.disabled = noHits;
};

const setActiveHit = (index) => {
  const prev = visibleHits[activeHitIndex];
  if (prev) prev.classList.remove("is-active");
  activeHitIndex = index;
  const hit = visibleHits[activeHitIndex];
  if (hit) {
    hit.classList.add("is-active");
    hit.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  updateSearchNav();
};

const moveActiveHit = (step) => {
  if (!visibleHits.length) return;
  let next =
    activeHitIndex === -1
      ? step > 0
        ? 0
        : visibleHits.length - 1
      : activeHitIndex + step;
  // Berputar ke awal/akhir daftar
  if (next < 0) next = visibleHits.length - 1;
  if (next >= visibleHits.length) next = 0;
  setActiveHit(next);
};

const searchBoxEl = document.querySelector("#search-box");
if (searchBoxEl) {
  searchBoxEl.addEventListener("input", () => {
    visibleHits = getVisibleHits(highlightText(searchBoxEl.value));
    activeHitIndex = -1;
    if (searchCounterEl) {
      searchCounterEl.classList.toggle("d-none", searchBoxEl.value.trim() === "");
    }
    updateSearchNav();
    scrollToHit(visibleHits[0]);
  });
  searchBoxEl.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveActiveHit(1);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      moveActiveHit(-1);
      return;
    }
    if (e.key !== "Enter") return;
    e.preventDefault();
    const target = visibleHits[activeHitIndex] || visibleHits[0];
    if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  if (searchPrevBtn) {
    searchPrevBtn.addEventListener("click", () => {
      moveActiveHit(-1);
      searchBoxEl.focus();
    });
  }
  if (searchNextBtn) {
    searchNextBtn.addEventListener("click", () => {
      moveActiveHit(1);
      searchBoxEl.focus();
    });
  }
}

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
