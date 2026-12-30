const WHATSAPP_NUMBER = "919879471039";
const FABRIC_KEYWORDS = [
  "Banarasi",
  "Kanjivaram",
  "Tissue Silk",
  "Cotton",
  "Paithani",
  "Viscose",
  "Georgette",
  "Organza",
  "Pashmina",
  "Chiffon",
  "Silk",
];

function loadLS(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

const state = {
  catalogs: [],
  activeTheme: "all",
  activeFabric: "all",
  priceRange: "all",
  sortBy: "default",
  search: "",
  activeCatalog: null,
  activeColorIndex: "all",
  pdpImages: [],
  pdpImageIndex: 0,
  favorites: new Set(loadLS("saurix_favs_v1", [])),
  recentIds: loadLS("saurix_recent_v1", []),
  bag: loadLS("saurix_bag_v1", []),
  deferredInstallPrompt: null,
  savedScrollY: 0,
  lbScale: 1,
};

const els = {
  grid: document.getElementById("catalogGrid"),
  empty: document.getElementById("emptyState"),
  emptyTitle: document.getElementById("emptyTitle"),
  emptyText: document.getElementById("emptyText"),
  resultsCount: document.getElementById("resultsCount"),
  scrollTopBtn: document.getElementById("scrollTopBtn"),
  toast: document.getElementById("toast"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  emptyResetBtn: document.getElementById("emptyResetBtn"),
  statCatalogs: document.getElementById("statCatalogs"),
  statPhotos: document.getElementById("statPhotos"),
  savedCount: document.getElementById("savedCount"),
  searchInput: document.getElementById("searchInput"),
  priceFilter: document.getElementById("priceFilter"),
  sortSelect: document.getElementById("sortSelect"),
  mobileFilterToggle: document.getElementById("mobileFilterToggle"),
  filterControls: document.getElementById("filterControls"),
  fabricPills: document.getElementById("fabricPills"),
  recentSection: document.getElementById("recentSection"),
  recentStrip: document.getElementById("recentStrip"),
  clearRecentBtn: document.getElementById("clearRecentBtn"),
  themeTabs: document.querySelectorAll(".theme-tabs .tab-btn"),
  navPills: document.querySelectorAll(".header-nav .nav-pill"),
  homeLogoLink: document.getElementById("homeLogoLink"),
  installAppBtn: document.getElementById("installAppBtn"),
  heroBanner: document.querySelector(".hero-banner"),
  storefront: document.getElementById("catalogStorefront"),
  // PDP elements
  pdpView: document.getElementById("pdpView"),
  pdpBackBtn: document.getElementById("pdpBackBtn"),
  pdpBreadcrumb: document.getElementById("pdpBreadcrumb"),
  pdpMainStage: document.getElementById("pdpMainStage"),
  pdpMainImg: document.getElementById("pdpMainImg"),
  pdpDesignPill: document.getElementById("pdpDesignPill"),
  pdpImgPrev: document.getElementById("pdpImgPrev"),
  pdpImgNext: document.getElementById("pdpImgNext"),
  pdpThumbs: document.getElementById("pdpThumbs"),
  pdpThemeBadge: document.getElementById("pdpThemeBadge"),
  pdpCrossLinkBtn: document.getElementById("pdpCrossLinkBtn"),
  pdpTitle: document.getElementById("pdpTitle"),
  pdpFavBtn: document.getElementById("pdpFavBtn"),
  pdpHeadline: document.getElementById("pdpHeadline"),
  pdpPrice: document.getElementById("pdpPrice"),
  pdpPriceNote: document.getElementById("pdpPriceNote"),
  pdpActiveColorLabel: document.getElementById("pdpActiveColorLabel"),
  pdpColorSwatches: document.getElementById("pdpColorSwatches"),
  pdpSuggestedSection: document.getElementById("pdpSuggestedSection"),
  pdpSuggestedGrid: document.getElementById("pdpSuggestedGrid"),
  pdpWhatsappBtn: document.getElementById("pdpWhatsappBtn"),
  pdpAddBagBtn: document.getElementById("pdpAddBagBtn"),
  pdpMobilePriceValue: document.getElementById("pdpMobilePriceValue"),
  pdpMobileBagBtn: document.getElementById("pdpMobileBagBtn"),
  pdpMobileWhatsappBtn: document.getElementById("pdpMobileWhatsappBtn"),
  pdpPdfBtn: document.getElementById("pdpPdfBtn"),
  pdpShareBtn: document.getElementById("pdpShareBtn"),
  pdpDriveBtn: document.getElementById("pdpDriveBtn"),
  pdpSpecsTable: document.getElementById("pdpSpecsTable"),
  pdpDescCard: document.getElementById("pdpDescCard"),
  pdpDescriptionBody: document.getElementById("pdpDescriptionBody"),
  // Bag
  floatingBagBtn: document.getElementById("floatingBagBtn"),
  bagCount: document.getElementById("bagCount"),
  bagModal: document.getElementById("bagModal"),
  bagBackdrop: document.getElementById("bagBackdrop"),
  bagCloseBtn: document.getElementById("bagCloseBtn"),
  bagList: document.getElementById("bagList"),
  bagClearBtn: document.getElementById("bagClearBtn"),
  bagWhatsappSend: document.getElementById("bagWhatsappSend"),
  // Lightbox
  lightbox: document.getElementById("lightbox"),
  lightboxImg: document.getElementById("lightboxImg"),
  lightboxCaption: document.getElementById("lightboxCaption"),
  lightboxWhatsapp: document.getElementById("lightboxWhatsapp"),
  lightboxClose: document.getElementById("lightboxClose"),
  lightboxPrev: document.getElementById("lightboxPrev"),
  lightboxNext: document.getElementById("lightboxNext"),
};

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add("hidden"), 2200);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatPriceDisplay(price, priceNum = null) {
  if (!price || priceNum === 0 || /^0+(?:\s*\/-)?$/.test(price.trim())) return "";
  const clean = price.trim();
  return /^(?:₹|rs)/i.test(clean) ? clean : `₹${clean}`;
}

function buildWhatsappUrl(catalog, designCode = null, seriesLabel = null) {
  const displayPrice = formatPriceDisplay(catalog.price, catalog.priceNum);
  const parts = [
    `Hello Saurashtra Sarees,`,
    `I would like to inquire about:`,
    `• Catalog: ${catalog.title}`,
    `• Shoot: ${catalog.shootShort || catalog.themeLabel}`,
  ];
  if (seriesLabel && seriesLabel !== "All") parts.push(`• Series: ${seriesLabel}`);
  if (designCode) parts.push(`• Design No: #${designCode}`);
  if (displayPrice) parts.push(`• Price: ${displayPrice}`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(parts.join("\n"))}`;
}

function setTheme(theme) {
  state.activeTheme = theme;
  els.themeTabs.forEach((b) => b.classList.toggle("active", b.dataset.theme === theme));
  els.navPills.forEach((b) => b.classList.toggle("active", b.dataset.navTheme === theme));
  renderCatalogGrid();
}

function resetAllFilters() {
  state.activeTheme = "all";
  state.activeFabric = "all";
  state.priceRange = "all";
  state.sortBy = "default";
  state.search = "";
  els.priceFilter.value = "all";
  els.sortSelect.value = "default";
  els.searchInput.value = "";
  renderFabricPills();
  setTheme("all");
}

function toggleFavorite(catId) {
  const added = !state.favorites.has(catId);
  if (added) state.favorites.add(catId);
  else state.favorites.delete(catId);
  saveLS("saurix_favs_v1", [...state.favorites]);
  els.savedCount.textContent = state.favorites.size;
  if (state.activeCatalog && state.activeCatalog.id === catId) {
    els.pdpFavBtn.textContent = added ? "❤️ Saved" : "🤍 Save";
  }
  showToast(added ? "❤️ Saved to Favorites" : "Removed from Favorites");
  renderCatalogGrid();
}

function recordRecent(catId) {
  state.recentIds = [catId, ...state.recentIds.filter((id) => id !== catId)].slice(0, 8);
  saveLS("saurix_recent_v1", state.recentIds);
  renderRecentStrip();
}

function renderRecentStrip() {
  const recents = state.recentIds
    .map((id) => state.catalogs.find((c) => c.id === id))
    .filter(Boolean);

  if (recents.length === 0) {
    els.recentSection.classList.add("hidden");
    return;
  }
  els.recentSection.classList.remove("hidden");
  els.recentStrip.innerHTML = "";
  for (const cat of recents) {
    const chip = document.createElement("div");
    chip.className = "recent-chip";
    const displayPrice = formatPriceDisplay(cat.price, cat.priceNum);
    chip.innerHTML = `
      <img src="${escapeHtml(cat.cover)}" alt="${escapeHtml(cat.title)}" loading="lazy" />
      <div class="recent-chip-info">
        <strong>${escapeHtml(cat.title)}</strong>
        <small>${escapeHtml(cat.shootShort || cat.themeLabel)}${displayPrice ? ` • ${escapeHtml(displayPrice)}` : ""}</small>
      </div>
    `;
    chip.addEventListener("click", () => openPDP(cat));
    els.recentStrip.appendChild(chip);
  }
}

function renderFabricPills() {
  const counts = new Map();
  for (const kw of FABRIC_KEYWORDS) counts.set(kw, 0);
  for (const cat of state.catalogs) {
    const hay = `${cat.fabric} ${cat.headline} ${cat.description}`.toLowerCase();
    for (const kw of FABRIC_KEYWORDS) {
      if (hay.includes(kw.toLowerCase())) counts.set(kw, counts.get(kw) + 1);
    }
  }
  const activeKws = FABRIC_KEYWORDS.filter((kw) => counts.get(kw) > 0);
  if (activeKws.length === 0) {
    els.fabricPills.classList.add("hidden");
    return;
  }
  els.fabricPills.classList.remove("hidden");
  els.fabricPills.innerHTML = "";

  const makePill = (label, value) => {
    const btn = document.createElement("button");
    btn.className = `fabric-pill ${state.activeFabric === value ? "active" : ""}`;
    btn.textContent = label;
    btn.addEventListener("click", () => {
      state.activeFabric = value;
      renderFabricPills();
      renderCatalogGrid();
    });
    return btn;
  };

  els.fabricPills.appendChild(makePill("All Fabrics", "all"));
  for (const kw of activeKws) {
    els.fabricPills.appendChild(makePill(kw, kw));
  }
}

function getFilteredCatalogs() {
  const q = state.search.trim().toLowerCase();
  const list = state.catalogs.filter((c) => {
    if (state.activeTheme === "saved") {
      if (!state.favorites.has(c.id)) return false;
    } else if (state.activeTheme !== "all" && c.theme !== state.activeTheme) {
      return false;
    }

    if (state.activeFabric !== "all") {
      const hay = `${c.fabric} ${c.headline} ${c.description}`.toLowerCase();
      if (!hay.includes(state.activeFabric.toLowerCase())) return false;
    }

    if (state.priceRange !== "all") {
      const p = c.priceNum;
      if (state.priceRange === "with-price" && !p) return false;
      if (state.priceRange === "under-800" && (!p || p >= 800)) return false;
      if (state.priceRange === "800-1200" && (!p || p < 800 || p > 1200)) return false;
      if (state.priceRange === "above-1200" && (!p || p <= 1200)) return false;
    }

    if (q) {
      const hay = `${c.title} ${c.headline} ${c.fabric} ${c.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (state.sortBy === "price-asc") {
    list.sort((a, b) => (a.priceNum || 999999) - (b.priceNum || 999999));
  } else if (state.sortBy === "price-desc") {
    list.sort((a, b) => (b.priceNum || -1) - (a.priceNum || -1));
  } else if (state.sortBy === "name-asc") {
    list.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
  } else if (state.sortBy === "colors-desc") {
    list.sort((a, b) => (b.colorCount || 0) - (a.colorCount || 0));
  }
  return list;
}

function createCatalogCard(cat) {
  const card = document.createElement("article");
  card.className = "catalog-card";
  const isFav = state.favorites.has(cat.id);
  const displayPrice = formatPriceDisplay(cat.price, cat.priceNum);

  const priceHtml = displayPrice
    ? `<span class="price-tag">${escapeHtml(displayPrice)}</span>`
    : `<span class="price-tag price-tag-inquiry">Rate on Inquiry</span>`;

  card.innerHTML = `
    <div class="card-thumb-wrap">
      <img class="card-thumb" src="${escapeHtml(cat.cover)}" alt="${escapeHtml(cat.title)}" loading="lazy" />
      <span class="badge card-theme ${cat.theme === "table" ? "badge-table" : ""}">
        ${escapeHtml(cat.themeLabel)}
      </span>
      <button class="card-fav-btn" type="button" aria-label="Save catalog">${isFav ? "❤️" : "🤍"}</button>
    </div>
    <div class="card-body">
      <h3 class="card-title">${escapeHtml(cat.title)}</h3>
      ${cat.fabric ? `<p class="card-fabric">${escapeHtml(cat.fabric)}</p>` : ""}
      <div class="card-meta">
        <span>${cat.colorCount} Colors • ${cat.imageCount} Photos</span>
        ${priceHtml}
      </div>
    </div>
  `;
  card.querySelector(".card-fav-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFavorite(cat.id);
  });
  card.addEventListener("click", () => openPDP(cat));
  return card;
}

function renderCatalogGrid() {
  const filtered = getFilteredCatalogs();
  const hasFilters =
    state.activeTheme !== "all" ||
    state.activeFabric !== "all" ||
    state.priceRange !== "all" ||
    state.sortBy !== "default" ||
    state.search.trim() !== "";

  const activeControlCount =
    (state.priceRange !== "all" ? 1 : 0) +
    (state.sortBy !== "default" ? 1 : 0) +
    (state.search.trim() !== "" ? 1 : 0);
  els.mobileFilterToggle.textContent =
    activeControlCount > 0 ? `⚙ Filters (${activeControlCount})` : "⚙ Filters";

  els.clearFiltersBtn.classList.toggle("hidden", !hasFilters);
  els.resultsCount.textContent = `Showing ${filtered.length} of ${state.catalogs.length} catalogs`;

  els.grid.innerHTML = "";
  if (filtered.length === 0) {
    if (state.activeTheme === "saved") {
      els.emptyTitle.textContent = "No saved catalogs yet";
      els.emptyText.textContent = "Tap 🤍 on any saree catalog to save it here for quick comparison.";
    } else {
      els.emptyTitle.textContent = "No matching catalogs found";
      els.emptyText.textContent = "Try clearing your search or switching theme/fabric filters.";
    }
    els.empty.classList.remove("hidden");
    return;
  }
  els.empty.classList.add("hidden");

  for (const cat of filtered) {
    els.grid.appendChild(createCatalogCard(cat));
  }
}

/* Inquiry Bag */
function updateBagUI() {
  els.bagCount.textContent = state.bag.length;
  els.floatingBagBtn.classList.toggle("hidden", state.bag.length === 0);

  if (state.activeCatalog) {
    const item = state.pdpImages[state.pdpImageIndex];
    const key = item ? `${state.activeCatalog.id}::${item.code}` : state.activeCatalog.id;
    const inBag = state.bag.some((b) => b.key === key);
    els.pdpAddBagBtn.textContent = inBag ? "✓ Added to Bag" : "🛍️ Add to Inquiry Bag";
    els.pdpMobileBagBtn.textContent = inBag ? "✓ In Bag" : "🛍️ + Bag";
  }

  const lines = [
    `Hello Saurashtra Sarees,`,
    `I would like to inquire about these ${state.bag.length} shortlisted item(s):`,
    "",
  ];
  state.bag.forEach((b, i) => {
    const bp = formatPriceDisplay(b.price);
    lines.push(
      `${i + 1}. ${b.title} (${b.shoot}) — #${b.code}${bp ? ` • ${bp}` : ""}`
    );
  });
  els.bagWhatsappSend.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function addCurrentToBag() {
  const cat = state.activeCatalog;
  const item = state.pdpImages[state.pdpImageIndex];
  if (!cat || !item) return;
  const key = `${cat.id}::${item.code}`;
  const idx = state.bag.findIndex((b) => b.key === key);
  if (idx >= 0) {
    state.bag.splice(idx, 1);
    showToast(`Removed #${item.code} from Inquiry Bag`);
  } else {
    state.bag.push({
      key,
      id: cat.id,
      title: cat.title,
      shoot: cat.shootShort || cat.themeLabel,
      code: item.code,
      price: formatPriceDisplay(cat.price, cat.priceNum),
      thumb: item.url,
    });
    showToast(`🛍️ Added #${item.code} to Inquiry Bag`);
  }
  saveLS("saurix_bag_v1", state.bag);
  updateBagUI();
}

function openBagModal() {
  els.bagList.innerHTML = "";
  if (state.bag.length === 0) {
    els.bagList.innerHTML = `<p style="color:var(--muted);text-align:center;padding:24px;">Your inquiry bag is empty.</p>`;
  } else {
    state.bag.forEach((b, idx) => {
      const bp = formatPriceDisplay(b.price);
      const row = document.createElement("div");
      row.className = "bag-item";
      row.innerHTML = `
        <img src="${escapeHtml(b.thumb)}" alt="${escapeHtml(b.title)}" />
        <div class="bag-item-info">
          <strong>${escapeHtml(b.title)} (#${escapeHtml(b.code)})</strong>
          <small>${escapeHtml(b.shoot)}${bp ? ` • ${escapeHtml(bp)}` : ""}</small>
        </div>
        <button class="bag-remove" type="button">✕</button>
      `;
      row.querySelector(".bag-remove").addEventListener("click", () => {
        state.bag.splice(idx, 1);
        saveLS("saurix_bag_v1", state.bag);
        updateBagUI();
        openBagModal();
      });
      els.bagList.appendChild(row);
    });
  }
  els.bagModal.classList.remove("hidden");
}

/* Product Details Screen */
function openPDP(cat, pushHistory = true) {
  const wasHidden = els.pdpView.classList.contains("hidden");
  if (wasHidden) {
    state.savedScrollY = window.scrollY;
  }

  state.activeCatalog = cat;
  state.activeColorIndex = cat.colors && cat.colors.length > 0 ? cat.colors[0].colorIndex : null;
  state.pdpImageIndex = 0;

  recordRecent(cat.id);
  if (pushHistory) {
    window.history.pushState({ catalogId: cat.id }, "", `#catalog=${encodeURIComponent(cat.id)}`);
  }

  els.pdpBreadcrumb.innerHTML = `Home › ${escapeHtml(cat.themeLabel)} › <strong>${escapeHtml(cat.title)}</strong>`;
  els.pdpThemeBadge.textContent = cat.themeLabel;
  els.pdpThemeBadge.className = `badge ${cat.theme === "table" ? "badge-table" : ""}`;
  els.pdpTitle.textContent = cat.title;
  els.pdpFavBtn.textContent = state.favorites.has(cat.id) ? "❤️ Saved" : "🤍 Save";
  els.pdpHeadline.textContent = cat.headline && cat.headline !== cat.title ? cat.headline : "";

  // Cross-link to sibling theme (Model <-> Table)
  const sibling = state.catalogs.find((c) => c.slug === cat.slug && c.theme !== cat.theme);
  if (sibling) {
    els.pdpCrossLinkBtn.textContent = `📸 Also in ${sibling.themeLabel} →`;
    els.pdpCrossLinkBtn.classList.remove("hidden");
    els.pdpCrossLinkBtn.onclick = () => openPDP(sibling);
  } else {
    els.pdpCrossLinkBtn.classList.add("hidden");
  }

  // Original Drive folder link
  if (cat.driveUrl) {
    els.pdpDriveBtn.href = cat.driveUrl;
    els.pdpDriveBtn.classList.remove("hidden");
  } else {
    els.pdpDriveBtn.classList.add("hidden");
  }

  const displayPrice = formatPriceDisplay(cat.price, cat.priceNum);
  if (displayPrice) {
    els.pdpPrice.textContent = displayPrice;
    els.pdpMobilePriceValue.textContent = displayPrice;
    els.pdpPriceNote.textContent = "💬 Inquire on WhatsApp for bulk orders";
  } else {
    els.pdpPrice.textContent = "Rate on Inquiry";
    els.pdpMobilePriceValue.textContent = "Rate on Inquiry";
    els.pdpPriceNote.textContent = "💬 Inquire on WhatsApp for bulk orders";
  }

  renderPDPSpecs(cat);
  renderPDPDescription(cat);
  renderPDPColors();
  rebuildPDPImages();
  renderSuggestedCatalogs(cat);

  if (els.heroBanner) els.heroBanner.classList.add("hidden");
  if (els.storefront) els.storefront.classList.add("hidden");
  els.pdpView.classList.remove("hidden");
  document.body.classList.add("pdp-open");
  window.scrollTo({ top: 0, behavior: wasHidden ? "instant" : "smooth" });
}

function closePDP(pushHistory = true) {
  els.pdpView.classList.add("hidden");
  if (els.heroBanner) els.heroBanner.classList.remove("hidden");
  if (els.storefront) els.storefront.classList.remove("hidden");
  document.body.classList.remove("pdp-open");
  if (pushHistory && window.location.hash.startsWith("#catalog=")) {
    window.history.pushState({}, "", window.location.pathname);
  }
  window.scrollTo({ top: state.savedScrollY || 0, behavior: "instant" });
}

function renderSuggestedCatalogs(cat) {
  const others = state.catalogs.filter((c) => c.id !== cat.id);
  const sameTheme = others.filter((c) => c.theme === cat.theme);
  const rest = others.filter((c) => c.theme !== cat.theme);
  const picks = [...sameTheme, ...rest].slice(0, 4);

  els.pdpSuggestedGrid.innerHTML = "";
  if (picks.length === 0) {
    els.pdpSuggestedSection.classList.add("hidden");
    return;
  }
  els.pdpSuggestedSection.classList.remove("hidden");
  for (const item of picks) {
    els.pdpSuggestedGrid.appendChild(createCatalogCard(item));
  }
}

function renderPDPSpecs(cat) {
  const rows = [
    ["📖 Catalogue", cat.title],
    ["📸 Shoot Type", cat.themeLabel],
    ["🧵 Fabric", cat.fabric],
    ["🌼 Body Design", cat.bodyDesign],
    ["👑 Pallu", cat.pallu],
    ["👚 Blouse Piece", cat.blouse],
    ["🎨 Available Shades", cat.shades || `${cat.colorCount} Colors (${cat.imageCount} Photos)`],
    ["📝 Note", cat.note],
  ].filter(([, val]) => Boolean(val));

  els.pdpSpecsTable.innerHTML = rows
    .map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`)
    .join("");
}

function renderPDPDescription(cat) {
  if (!cat.description) {
    els.pdpDescCard.classList.add("hidden");
    return;
  }
  els.pdpDescCard.classList.remove("hidden");
  const lines = cat.description
    .split("\n")
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !/^(?:wholesale\s*)?(?:catalog(?:ue)?|price|rate|(?:available\s*)?shades?)\b/i.test(
          l.replace(/^\*+/, "")
        )
    );

  const previewLimit = 4;
  const hasMore = lines.length > previewLimit;
  let expanded = false;

  const draw = () => {
    const visible = expanded || !hasMore ? lines : lines.slice(0, previewLimit);
    els.pdpDescriptionBody.innerHTML = visible
      .map((line) => `<p>${escapeHtml(line.replace(/^\*+|\*+$/g, ""))}</p>`)
      .join("");
    if (hasMore) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "desc-toggle-btn";
      btn.textContent = expanded ? "Show less ▴" : `Read more (${lines.length - previewLimit} more lines) ▾`;
      btn.addEventListener("click", () => {
        expanded = !expanded;
        draw();
      });
      els.pdpDescriptionBody.appendChild(btn);
    }
  };
  draw();
}

function renderPDPColors() {
  const cat = state.activeCatalog;
  els.pdpColorSwatches.innerHTML = "";
  let activeCard = null;

  for (const col of cat.colors) {
    const thumbUrl = col.items && col.items[0] ? col.items[0].url : cat.cover;
    const isActive = state.activeColorIndex === col.colorIndex;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `color-swatch-card ${isActive ? "active" : ""}`;
    btn.setAttribute("aria-label", `Color ${col.label}`);
    btn.innerHTML = `
      <img src="${thumbUrl}" alt="Color ${col.label}" loading="lazy" />
      <span class="color-swatch-label">${col.label}</span>
    `;
    if (isActive) activeCard = btn;
    btn.addEventListener("click", () => {
      state.activeColorIndex = col.colorIndex;
      state.pdpImageIndex = 0;
      renderPDPColors();
      rebuildPDPImages();
    });
    els.pdpColorSwatches.appendChild(btn);
  }

  if (activeCard) {
    activeCard.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
}

function rebuildPDPImages() {
  const cat = state.activeCatalog;
  const items = [];
  let activeLabel = "";

  for (const col of cat.colors) {
    if (state.activeColorIndex === col.colorIndex) {
      activeLabel = col.label;
      for (const item of col.items) {
        items.push({ ...item, colorLabel: col.label });
      }
    }
  }

  state.pdpImages = items;
  els.pdpActiveColorLabel.textContent = activeLabel;
  updatePDPMainImage();
}

function updatePDPMainImage() {
  const cat = state.activeCatalog;
  const item = state.pdpImages[state.pdpImageIndex];
  if (!cat || !item) return;

  els.pdpMainImg.src = item.url;
  els.pdpMainImg.alt = `${cat.title} #${item.code}`;
  els.pdpDesignPill.textContent = `#${item.code} • ${state.pdpImageIndex + 1}/${state.pdpImages.length}`;
  const waUrl = buildWhatsappUrl(cat, item.code, item.colorLabel);
  els.pdpWhatsappBtn.href = waUrl;
  els.pdpMobileWhatsappBtn.href = waUrl;
  updateBagUI();

  // Preload next & prev images for instant swipe/navigation
  if (state.pdpImages.length > 1) {
    const nextIdx = (state.pdpImageIndex + 1) % state.pdpImages.length;
    const prevIdx = (state.pdpImageIndex - 1 + state.pdpImages.length) % state.pdpImages.length;
    new Image().src = state.pdpImages[nextIdx].url;
    new Image().src = state.pdpImages[prevIdx].url;
  }

  els.pdpThumbs.innerHTML = "";
  let activeThumb = null;
  state.pdpImages.forEach((img, idx) => {
    const btn = document.createElement("button");
    btn.className = `pdp-thumb-btn ${idx === state.pdpImageIndex ? "active" : ""}`;
    if (idx === state.pdpImageIndex) activeThumb = btn;
    btn.innerHTML = `<img src="${img.url}" alt="#${img.code}" loading="lazy" />`;
    btn.addEventListener("click", () => {
      state.pdpImageIndex = idx;
      updatePDPMainImage();
    });
    els.pdpThumbs.appendChild(btn);
  });
  if (activeThumb) {
    activeThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
}

function stepPDPImage(delta) {
  if (state.pdpImages.length === 0) return;
  state.pdpImageIndex =
    (state.pdpImageIndex + delta + state.pdpImages.length) % state.pdpImages.length;
  updatePDPMainImage();
}

/* Branded PDF Lookbook Generator */
function loadImageAsJpegDataUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      resolve({
        dataUrl: canvas.toDataURL("image/jpeg", 0.85),
        w: img.naturalWidth,
        h: img.naturalHeight,
      });
    };
    img.onerror = reject;
    img.src = url;
  });
}

async function downloadCatalogPDF() {
  const cat = state.activeCatalog;
  if (!cat) return;
  if (!window.jspdf) {
    showToast("PDF library is still loading — please try again in a second");
    return;
  }
  const origText = els.pdpPdfBtn.textContent;
  els.pdpPdfBtn.disabled = true;
  els.pdpPdfBtn.textContent = "⏳ Creating PDF…";

  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const displayPrice = formatPriceDisplay(cat.price, cat.priceNum);

    // Header
    doc.setFillColor(125, 17, 24);
    doc.rect(0, 0, pageW, 24, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text("SAURASHTRA SAREES", 14, 12);
    doc.setFontSize(9.5);
    doc.text("Make Occasion Better  •  WhatsApp: +91 98794 71039  •  Surat, Gujarat", 14, 19);

    doc.setTextColor(28, 23, 20);
    doc.setFontSize(15);
    doc.text(`${cat.title} (${cat.themeLabel})`, 14, 34);
    doc.setFontSize(10.5);
    doc.text(
      `${displayPrice ? `Price: ${displayPrice}  •  ` : ""}${cat.fabric ? `Fabric: ${cat.fabric}` : ""}`,
      14,
      41
    );

    const allItems = [];
    for (const col of cat.colors) {
      for (const it of col.items) allItems.push(it);
    }

    let x = 14;
    let y = 48;
    const cellW = 86;
    const cellH = 112;

    for (let i = 0; i < allItems.length; i++) {
      const it = allItems[i];
      if (y + cellH + 12 > 285) {
        doc.addPage();
        y = 16;
        x = 14;
      }
      try {
        const { dataUrl, w, h } = await loadImageAsJpegDataUrl(it.url);
        const ratio = w && h ? Math.min(cellW / w, cellH / h) : 1;
        const drawW = w && h ? w * ratio : cellW;
        const drawH = w && h ? h * ratio : cellH;
        const offsetX = x + (cellW - drawW) / 2;
        const offsetY = y + (cellH - drawH) / 2;
        doc.addImage(dataUrl, "JPEG", offsetX, offsetY, drawW, drawH);
        doc.setFontSize(10);
        doc.text(`Design #${it.code}`, x + 2, y + cellH + 5);
      } catch {
        // Skip broken image
      }
      if (x === 14) {
        x = 110;
      } else {
        x = 14;
        y += cellH + 14;
      }
    }

    doc.save(`${cat.title}-${cat.shootShort || cat.themeLabel}-SaurashtraSarees.pdf`);
  } finally {
    els.pdpPdfBtn.disabled = false;
    els.pdpPdfBtn.textContent = origText;
  }
}

/* Lightbox + Pinch/Double-Tap Zoom */
function resetLightboxZoom() {
  state.lbScale = 1;
  els.lightboxImg.style.transform = "scale(1)";
  els.lightboxImg.classList.remove("zoomed");
}

function openLightbox() {
  resetLightboxZoom();
  updateLightbox();
  els.lightbox.classList.remove("hidden");
}
function closeLightbox() {
  resetLightboxZoom();
  els.lightbox.classList.add("hidden");
}
function updateLightbox() {
  resetLightboxZoom();
  const cat = state.activeCatalog;
  const item = state.pdpImages[state.pdpImageIndex];
  if (!cat || !item) return;
  els.lightboxImg.src = item.url;
  els.lightboxImg.alt = `${cat.title} #${item.code}`;
  els.lightboxCaption.textContent = `${cat.title} (${cat.themeLabel}) — #${item.code} (${state.pdpImageIndex + 1}/${state.pdpImages.length})`;
  els.lightboxWhatsapp.href = buildWhatsappUrl(cat, item.code, item.colorLabel);
}

els.lightboxImg.addEventListener("dblclick", () => {
  state.lbScale = state.lbScale > 1 ? 1 : 2.2;
  els.lightboxImg.style.transform = `scale(${state.lbScale})`;
  els.lightboxImg.classList.toggle("zoomed", state.lbScale > 1);
});

let pinchStartDist = 0;
let pinchStartScale = 1;
els.lightboxImg.addEventListener(
  "touchstart",
  (e) => {
    if (e.touches.length === 2) {
      pinchStartDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartScale = state.lbScale;
    }
  },
  { passive: true }
);
els.lightboxImg.addEventListener(
  "touchmove",
  (e) => {
    if (e.touches.length === 2 && pinchStartDist > 0) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      state.lbScale = Math.min(3.5, Math.max(1, pinchStartScale * (dist / pinchStartDist)));
      els.lightboxImg.style.transform = `scale(${state.lbScale})`;
      els.lightboxImg.classList.toggle("zoomed", state.lbScale > 1);
    }
  },
  { passive: true }
);

/* Events */
els.themeTabs.forEach((btn) => btn.addEventListener("click", () => setTheme(btn.dataset.theme)));
els.navPills.forEach((btn) =>
  btn.addEventListener("click", () => {
    closePDP();
    setTheme(btn.dataset.navTheme);
  })
);
els.homeLogoLink.addEventListener("click", (e) => {
  e.preventDefault();
  closePDP();
  resetAllFilters();
});

els.priceFilter.addEventListener("change", (e) => {
  state.priceRange = e.target.value;
  renderCatalogGrid();
});
els.sortSelect.addEventListener("change", (e) => {
  state.sortBy = e.target.value;
  renderCatalogGrid();
});
els.searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderCatalogGrid();
});
els.clearFiltersBtn.addEventListener("click", resetAllFilters);
els.emptyResetBtn.addEventListener("click", resetAllFilters);
els.clearRecentBtn.addEventListener("click", () => {
  state.recentIds = [];
  saveLS("saurix_recent_v1", []);
  renderRecentStrip();
});
els.mobileFilterToggle.addEventListener("click", () => {
  const isOpen = els.filterControls.classList.toggle("open");
  els.mobileFilterToggle.setAttribute("aria-expanded", String(isOpen));
});

function attachSwipe(el, onPrev, onNext) {
  let startX = 0;
  el.addEventListener("touchstart", (e) => (startX = e.changedTouches[0].clientX), { passive: true });
  el.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) {
        if (dx > 0) onPrev();
        else onNext();
      }
    },
    { passive: true }
  );
}

attachSwipe(els.pdpMainStage, () => stepPDPImage(-1), () => stepPDPImage(1));
attachSwipe(
  els.lightbox,
  () => {
    stepPDPImage(-1);
    updateLightbox();
  },
  () => {
    stepPDPImage(1);
    updateLightbox();
  }
);

els.pdpBackBtn.addEventListener("click", () => closePDP());
window.addEventListener("popstate", () => {
  if (window.location.hash.startsWith("#catalog=")) {
    const targetId = decodeURIComponent(window.location.hash.slice(9));
    const found = state.catalogs.find((c) => c.id === targetId);
    if (found) openPDP(found, false);
  } else if (!els.pdpView.classList.contains("hidden")) {
    closePDP(false);
  }
});
els.pdpFavBtn.addEventListener("click", () => state.activeCatalog && toggleFavorite(state.activeCatalog.id));
els.pdpAddBagBtn.addEventListener("click", addCurrentToBag);
els.pdpMobileBagBtn.addEventListener("click", addCurrentToBag);
els.pdpPdfBtn.addEventListener("click", downloadCatalogPDF);
els.pdpImgPrev.addEventListener("click", (e) => {
  e.stopPropagation();
  stepPDPImage(-1);
});
els.pdpImgNext.addEventListener("click", (e) => {
  e.stopPropagation();
  stepPDPImage(1);
});
els.pdpMainStage.addEventListener("click", openLightbox);

els.pdpDesignPill.addEventListener("click", async (e) => {
  e.stopPropagation();
  const cat = state.activeCatalog;
  const item = state.pdpImages[state.pdpImageIndex];
  if (!cat || !item) return;
  const dp = formatPriceDisplay(cat.price, cat.priceNum);
  const text = `${cat.title} #${item.code}${dp ? ` - ${dp}` : ""}`;
  try {
    await navigator.clipboard.writeText(text);
    showToast(`✓ Copied: ${text}`);
  } catch {
    // Ignore
  }
});

els.scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
window.addEventListener(
  "scroll",
  () => {
    els.scrollTopBtn.classList.toggle("hidden", window.scrollY < 420);
  },
  { passive: true }
);

els.pdpShareBtn.addEventListener("click", async () => {
  const cat = state.activeCatalog;
  if (!cat) return;
  const shareUrl = window.location.href;
  const displayPrice = formatPriceDisplay(cat.price, cat.priceNum);
  const shareText = `${cat.title} (${cat.themeLabel})${displayPrice ? ` — ${displayPrice}` : ""} | Saurashtra Sarees`;
  if (navigator.share) {
    try {
      await navigator.share({ title: cat.title, text: shareText, url: shareUrl });
      return;
    } catch {
      // Fall through to clipboard
    }
  }
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast("✓ Catalog link copied");
  } catch {
    // Ignore
  }
});

els.floatingBagBtn.addEventListener("click", openBagModal);
els.bagCloseBtn.addEventListener("click", () => els.bagModal.classList.add("hidden"));
els.bagBackdrop.addEventListener("click", () => els.bagModal.classList.add("hidden"));
els.bagClearBtn.addEventListener("click", () => {
  state.bag = [];
  saveLS("saurix_bag_v1", []);
  updateBagUI();
  openBagModal();
});

els.lightboxClose.addEventListener("click", closeLightbox);
els.lightboxPrev.addEventListener("click", () => {
  stepPDPImage(-1);
  updateLightbox();
});
els.lightboxNext.addEventListener("click", () => {
  stepPDPImage(1);
  updateLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== els.searchInput && els.pdpView.classList.contains("hidden")) {
    e.preventDefault();
    els.searchInput.focus();
    return;
  }
  if (e.key === "Escape" && document.activeElement === els.searchInput) {
    els.searchInput.value = "";
    state.search = "";
    renderCatalogGrid();
    els.searchInput.blur();
    return;
  }
  if (!els.lightbox.classList.contains("hidden")) {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") {
      stepPDPImage(-1);
      updateLightbox();
    }
    if (e.key === "ArrowRight") {
      stepPDPImage(1);
      updateLightbox();
    }
  } else if (!els.bagModal.classList.contains("hidden") && e.key === "Escape") {
    els.bagModal.classList.add("hidden");
  } else if (!els.pdpView.classList.contains("hidden")) {
    if (e.key === "Escape") closePDP();
    if (e.key === "ArrowLeft") stepPDPImage(-1);
    if (e.key === "ArrowRight") stepPDPImage(1);
  }
});

/* PWA Service Worker & Install Prompt */
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  state.deferredInstallPrompt = e;
  els.installAppBtn.classList.remove("hidden");
});
els.installAppBtn.addEventListener("click", async () => {
  if (!state.deferredInstallPrompt) return;
  state.deferredInstallPrompt.prompt();
  await state.deferredInstallPrompt.userChoice;
  state.deferredInstallPrompt = null;
  els.installAppBtn.classList.add("hidden");
});

async function init() {
  els.savedCount.textContent = state.favorites.size;
  updateBagUI();

  try {
    const res = await fetch("data/catalogs.json", { cache: "no-store" });
    if (!res.ok) throw new Error("catalogs.json not found");
    const data = await res.json();
    state.catalogs = data.catalogs || [];

    const totalPhotos = state.catalogs.reduce((s, c) => s + (c.imageCount || 0), 0);
    els.statCatalogs.textContent = state.catalogs.length;
    els.statPhotos.textContent = totalPhotos;

    renderFabricPills();
    renderRecentStrip();
    renderCatalogGrid();

    if (window.location.hash.startsWith("#catalog=")) {
      const targetId = decodeURIComponent(window.location.hash.slice(9));
      const found = state.catalogs.find((c) => c.id === targetId);
      if (found) openPDP(found, false);
    }
  } catch {
    els.resultsCount.textContent = "Awaiting first sync";
    els.empty.classList.remove("hidden");
  }
}

init();
