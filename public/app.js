const WHATSAPP_NUMBER = "919879471039";

const state = {
  catalogs: [],
  activeTheme: "all",
  activeColorName: "all",
  priceRange: "all",
  sortBy: "default",
  search: "",
  activeCatalog: null,
  activeColorIndex: "all",
  pdpImages: [],
  pdpImageIndex: 0,
};

const els = {
  grid: document.getElementById("catalogGrid"),
  empty: document.getElementById("emptyState"),
  resultsCount: document.getElementById("resultsCount"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  emptyResetBtn: document.getElementById("emptyResetBtn"),
  statCatalogs: document.getElementById("statCatalogs"),
  statPhotos: document.getElementById("statPhotos"),
  searchInput: document.getElementById("searchInput"),
  colorFilter: document.getElementById("colorFilter"),
  priceFilter: document.getElementById("priceFilter"),
  sortSelect: document.getElementById("sortSelect"),
  mobileFilterToggle: document.getElementById("mobileFilterToggle"),
  filterControls: document.getElementById("filterControls"),
  themeTabs: document.querySelectorAll(".theme-tabs .tab-btn"),
  navPills: document.querySelectorAll(".header-nav .nav-pill"),
  homeLogoLink: document.getElementById("homeLogoLink"),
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
  pdpTitle: document.getElementById("pdpTitle"),
  pdpHeadline: document.getElementById("pdpHeadline"),
  pdpPrice: document.getElementById("pdpPrice"),
  pdpPriceNote: document.getElementById("pdpPriceNote"),
  pdpActiveColorLabel: document.getElementById("pdpActiveColorLabel"),
  pdpColorSwatches: document.getElementById("pdpColorSwatches"),
  pdpDesignChips: document.getElementById("pdpDesignChips"),
  pdpWhatsappBtn: document.getElementById("pdpWhatsappBtn"),
  pdpMobilePriceValue: document.getElementById("pdpMobilePriceValue"),
  pdpMobileWhatsappBtn: document.getElementById("pdpMobileWhatsappBtn"),
  pdpShareBtn: document.getElementById("pdpShareBtn"),
  pdpSpecsTable: document.getElementById("pdpSpecsTable"),
  pdpDescCard: document.getElementById("pdpDescCard"),
  pdpDescriptionBody: document.getElementById("pdpDescriptionBody"),
  // Lightbox
  lightbox: document.getElementById("lightbox"),
  lightboxImg: document.getElementById("lightboxImg"),
  lightboxCaption: document.getElementById("lightboxCaption"),
  lightboxWhatsapp: document.getElementById("lightboxWhatsapp"),
  lightboxClose: document.getElementById("lightboxClose"),
  lightboxPrev: document.getElementById("lightboxPrev"),
  lightboxNext: document.getElementById("lightboxNext"),
};

function buildWhatsappUrl(catalog, designCode = null, colorLabel = null) {
  const parts = [
    `Hello Saurashtra Sarees,`,
    `I would like to inquire about:`,
    `• Catalog: ${catalog.title}`,
    `• Shoot: ${catalog.shootShort || catalog.themeLabel}`,
  ];
  if (colorLabel && colorLabel !== "All") parts.push(`• Shade: ${colorLabel}`);
  if (designCode) parts.push(`• Design No: #${designCode}`);
  if (catalog.price) parts.push(`• Price: ${catalog.price}`);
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
  state.activeColorName = "all";
  state.priceRange = "all";
  state.sortBy = "default";
  state.search = "";
  els.colorFilter.value = "all";
  els.priceFilter.value = "all";
  els.sortSelect.value = "default";
  els.searchInput.value = "";
  setTheme("all");
}

function populateColorFilter() {
  const colorCounts = new Map();
  for (const cat of state.catalogs) {
    for (const c of cat.colors || []) {
      if (c.colorName) {
        colorCounts.set(c.colorName, (colorCounts.get(c.colorName) || 0) + 1);
      }
    }
  }
  const sortedColors = [...colorCounts.keys()].sort((a, b) => a.localeCompare(b));
  els.colorFilter.innerHTML = `<option value="all">All Colors (${sortedColors.length})</option>`;
  for (const name of sortedColors) {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = `${name} (${colorCounts.get(name)})`;
    els.colorFilter.appendChild(opt);
  }
}

function getFilteredCatalogs() {
  const q = state.search.trim().toLowerCase();
  const list = state.catalogs.filter((c) => {
    if (state.activeTheme !== "all" && c.theme !== state.activeTheme) return false;

    if (state.activeColorName !== "all") {
      const hasColor = (c.colors || []).some((col) => col.colorName === state.activeColorName);
      if (!hasColor) return false;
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

function renderCatalogGrid() {
  const filtered = getFilteredCatalogs();
  const hasFilters =
    state.activeTheme !== "all" ||
    state.activeColorName !== "all" ||
    state.priceRange !== "all" ||
    state.sortBy !== "default" ||
    state.search.trim() !== "";

  els.clearFiltersBtn.classList.toggle("hidden", !hasFilters);
  els.resultsCount.textContent = `Showing ${filtered.length} of ${state.catalogs.length} catalogs`;

  els.grid.innerHTML = "";
  if (filtered.length === 0) {
    els.empty.classList.remove("hidden");
    return;
  }
  els.empty.classList.add("hidden");

  for (const cat of filtered) {
    const card = document.createElement("article");
    card.className = "catalog-card";

    const swatchDots = (cat.colors || [])
      .filter((c) => c.colorHex)
      .slice(0, 8)
      .map(
        (c) =>
          `<span class="swatch-dot" style="background:${c.colorHex}" title="${c.label}"></span>`
      )
      .join("");

    const priceHtml = cat.price
      ? `<span class="price-tag">${cat.price}</span>`
      : `<span class="price-tag price-tag-inquiry">Rate on Inquiry</span>`;

    card.innerHTML = `
      <div class="card-thumb-wrap">
        <img class="card-thumb" src="${cat.cover}" alt="${cat.title}" loading="lazy" />
        <span class="badge card-theme ${cat.theme === "table" ? "badge-table" : ""}">
          ${cat.themeLabel}
        </span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${cat.title}</h3>
        ${cat.fabric ? `<p class="card-fabric">${cat.fabric}</p>` : ""}
        ${swatchDots ? `<div class="card-swatches">${swatchDots}</div>` : ""}
        <div class="card-meta">
          <span>${cat.colorCount} Colors • ${cat.imageCount} Photos</span>
          ${priceHtml}
        </div>
      </div>
    `;
    card.addEventListener("click", () => openPDP(cat));
    els.grid.appendChild(card);
  }
}

/* Product Details Page (PDP) */
function openPDP(cat) {
  state.activeCatalog = cat;
  state.activeColorIndex = "all";
  state.pdpImageIndex = 0;

  window.history.replaceState(null, "", `#catalog=${encodeURIComponent(cat.id)}`);

  els.pdpBreadcrumb.innerHTML = `Home › ${cat.themeLabel} › <strong>${cat.title}</strong>`;
  els.pdpThemeBadge.textContent = cat.themeLabel;
  els.pdpThemeBadge.className = `badge ${cat.theme === "table" ? "badge-table" : ""}`;
  els.pdpTitle.textContent = cat.title;
  els.pdpHeadline.textContent = cat.headline && cat.headline !== cat.title ? cat.headline : "";

  if (cat.price) {
    els.pdpPrice.textContent = cat.price;
    els.pdpMobilePriceValue.textContent = cat.price;
    els.pdpPriceNote.textContent = "Wholesale / Direct Surat Rate • Inquire on WhatsApp for bulk orders";
  } else {
    els.pdpPrice.textContent = "Rate on Inquiry";
    els.pdpMobilePriceValue.textContent = "Rate on Inquiry";
    els.pdpPriceNote.textContent = "Tap WhatsApp below to get today's best Surat rate";
  }

  renderPDPSpecs(cat);
  renderPDPDescription(cat);
  renderPDPColors();
  rebuildPDPImages();

  els.pdpView.classList.remove("hidden");
  els.pdpView.scrollTop = 0;
  document.body.style.overflow = "hidden";
}

function closePDP() {
  els.pdpView.classList.add("hidden");
  document.body.style.overflow = "";
  if (window.location.hash.startsWith("#catalog=")) {
    window.history.replaceState(null, "", window.location.pathname);
  }
}

function renderPDPSpecs(cat) {
  const rows = [
    ["Catalogue Name", cat.title],
    ["Shoot Type", cat.themeLabel],
    ["Fabric", cat.fabric],
    ["Body Design", cat.bodyDesign],
    ["Pallu", cat.pallu],
    ["Blouse Piece", cat.blouse],
    ["Available Shades", cat.shades || `${cat.colorCount} Colors (${cat.imageCount} Photos)`],
    ["Note", cat.note],
  ].filter(([, val]) => Boolean(val));

  els.pdpSpecsTable.innerHTML = rows
    .map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`)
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
    .filter((l) => l && !/^(catalog(?:ue)?|price|rate)\b/i.test(l.replace(/^\*+/, "")));

  els.pdpDescriptionBody.innerHTML = lines
    .map((line) => `<p>${line.replace(/^\*+|\*+$/g, "")}</p>`)
    .join("");
}

function renderPDPColors() {
  const cat = state.activeCatalog;
  els.pdpColorSwatches.innerHTML = "";

  const makeBtn = (label, value, hex = "") => {
    const btn = document.createElement("button");
    btn.className = `tab-btn ${state.activeColorIndex === value ? "active" : ""}`;
    btn.innerHTML = hex
      ? `<span class="swatch-dot" style="background:${hex}"></span> ${label}`
      : label;
    btn.addEventListener("click", () => {
      state.activeColorIndex = value;
      state.pdpImageIndex = 0;
      renderPDPColors();
      rebuildPDPImages();
    });
    return btn;
  };

  els.pdpColorSwatches.appendChild(makeBtn(`All Shades (${cat.imageCount})`, "all"));
  for (const col of cat.colors) {
    els.pdpColorSwatches.appendChild(
      makeBtn(`${col.label} (${col.items.length})`, col.colorIndex, col.colorHex || "")
    );
  }
}

function rebuildPDPImages() {
  const cat = state.activeCatalog;
  const items = [];
  let activeLabel = "All Shades";

  for (const col of cat.colors) {
    if (state.activeColorIndex === "all" || state.activeColorIndex === col.colorIndex) {
      if (state.activeColorIndex === col.colorIndex) {
        activeLabel = col.label;
      }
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
  els.pdpDesignPill.textContent = `#${item.code} • ${item.colorLabel}`;
  const waUrl = buildWhatsappUrl(cat, item.code, item.colorLabel);
  els.pdpWhatsappBtn.href = waUrl;
  els.pdpMobileWhatsappBtn.href = waUrl;

  // Thumbnails
  els.pdpThumbs.innerHTML = "";
  state.pdpImages.forEach((img, idx) => {
    const btn = document.createElement("button");
    btn.className = `pdp-thumb-btn ${idx === state.pdpImageIndex ? "active" : ""}`;
    btn.innerHTML = `<img src="${img.url}" alt="#${img.code}" loading="lazy" />`;
    btn.addEventListener("click", () => {
      state.pdpImageIndex = idx;
      updatePDPMainImage();
    });
    els.pdpThumbs.appendChild(btn);
  });

  // Design Number Chips
  els.pdpDesignChips.innerHTML = "";
  state.pdpImages.forEach((img, idx) => {
    const chip = document.createElement("button");
    chip.className = `design-chip ${idx === state.pdpImageIndex ? "active" : ""}`;
    chip.textContent = `#${img.code}`;
    chip.addEventListener("click", () => {
      state.pdpImageIndex = idx;
      updatePDPMainImage();
    });
    els.pdpDesignChips.appendChild(chip);
  });
}

function stepPDPImage(delta) {
  if (state.pdpImages.length === 0) return;
  state.pdpImageIndex =
    (state.pdpImageIndex + delta + state.pdpImages.length) % state.pdpImages.length;
  updatePDPMainImage();
}

/* Lightbox */
function openLightbox() {
  updateLightbox();
  els.lightbox.classList.remove("hidden");
}

function closeLightbox() {
  els.lightbox.classList.add("hidden");
}

function updateLightbox() {
  const cat = state.activeCatalog;
  const item = state.pdpImages[state.pdpImageIndex];
  if (!cat || !item) return;
  els.lightboxImg.src = item.url;
  els.lightboxImg.alt = `${cat.title} #${item.code}`;
  els.lightboxCaption.textContent = `${cat.title} (${cat.themeLabel}) — #${item.code}`;
  els.lightboxWhatsapp.href = buildWhatsappUrl(cat, item.code, item.colorLabel);
}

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

els.colorFilter.addEventListener("change", (e) => {
  state.activeColorName = e.target.value;
  renderCatalogGrid();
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
els.mobileFilterToggle.addEventListener("click", () => {
  const isOpen = els.filterControls.classList.toggle("open");
  els.mobileFilterToggle.setAttribute("aria-expanded", String(isOpen));
});

function attachSwipe(el, onPrev, onNext) {
  let startX = 0;
  el.addEventListener(
    "touchstart",
    (e) => {
      startX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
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

els.pdpBackBtn.addEventListener("click", closePDP);
els.pdpImgPrev.addEventListener("click", (e) => {
  e.stopPropagation();
  stepPDPImage(-1);
});
els.pdpImgNext.addEventListener("click", (e) => {
  e.stopPropagation();
  stepPDPImage(1);
});
els.pdpMainStage.addEventListener("click", openLightbox);

els.pdpShareBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    els.pdpShareBtn.textContent = "✓ Link Copied!";
    setTimeout(() => {
      els.pdpShareBtn.textContent = "🔗 Copy Link";
    }, 1800);
  } catch {
    // Fallback ignored
  }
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
  } else if (!els.pdpView.classList.contains("hidden")) {
    if (e.key === "Escape") closePDP();
    if (e.key === "ArrowLeft") stepPDPImage(-1);
    if (e.key === "ArrowRight") stepPDPImage(1);
  }
});

async function init() {
  try {
    const res = await fetch(`data/catalogs.json?t=${Date.now()}`);
    if (!res.ok) throw new Error("catalogs.json not found");
    const data = await res.json();
    state.catalogs = data.catalogs || [];

    const totalPhotos = state.catalogs.reduce((s, c) => s + (c.imageCount || 0), 0);
    els.statCatalogs.textContent = state.catalogs.length;
    els.statPhotos.textContent = totalPhotos;

    populateColorFilter();
    renderCatalogGrid();

    // Deep-link support (#catalog=model--Indrani-Vol-5)
    if (window.location.hash.startsWith("#catalog=")) {
      const targetId = decodeURIComponent(window.location.hash.slice(9));
      const found = state.catalogs.find((c) => c.id === targetId);
      if (found) openPDP(found);
    }
  } catch {
    els.resultsCount.textContent = "Awaiting first sync";
    els.empty.classList.remove("hidden");
  }
}

init();
