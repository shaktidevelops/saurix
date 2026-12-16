const WHATSAPP_NUMBER = "919879471039";

const state = {
  catalogs: [],
  activeTheme: "all",
  search: "",
  activeCatalog: null,
  activeColorIndex: "all",
  lightboxItems: [],
  lightboxIndex: 0,
};

const els = {
  grid: document.getElementById("catalogGrid"),
  empty: document.getElementById("emptyState"),
  syncStatus: document.getElementById("syncStatus"),
  searchInput: document.getElementById("searchInput"),
  themeTabs: document.querySelectorAll(".theme-tabs .tab-btn"),
  modal: document.getElementById("catalogModal"),
  modalBackdrop: document.getElementById("modalBackdrop"),
  modalClose: document.getElementById("modalClose"),
  modalThemeBadge: document.getElementById("modalThemeBadge"),
  modalTitle: document.getElementById("modalTitle"),
  modalHeadline: document.getElementById("modalHeadline"),
  modalPrice: document.getElementById("modalPrice"),
  modalWhatsappBtn: document.getElementById("modalWhatsappBtn"),
  modalDescription: document.getElementById("modalDescription"),
  colorTabs: document.getElementById("colorTabs"),
  galleryGrid: document.getElementById("galleryGrid"),
  lightbox: document.getElementById("lightbox"),
  lightboxImg: document.getElementById("lightboxImg"),
  lightboxCaption: document.getElementById("lightboxCaption"),
  lightboxWhatsapp: document.getElementById("lightboxWhatsapp"),
  lightboxClose: document.getElementById("lightboxClose"),
  lightboxPrev: document.getElementById("lightboxPrev"),
  lightboxNext: document.getElementById("lightboxNext"),
};

function buildWhatsappUrl(catalog, designCode = null) {
  const parts = [
    `Hello Saurashtra Sarees,`,
    `I would like to inquire about:`,
    `• Catalog: ${catalog.title}`,
    `• Shoot: ${catalog.shootShort || catalog.themeLabel}`,
  ];
  if (designCode) parts.push(`• Design No: ${designCode}`);
  if (catalog.price) parts.push(`• Price: ${catalog.price}`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(parts.join("\n"))}`;
}

function renderCatalogGrid() {
  const q = state.search.trim().toLowerCase();
  const filtered = state.catalogs.filter((c) => {
    if (state.activeTheme !== "all" && c.theme !== state.activeTheme) return false;
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.headline.toLowerCase().includes(q) ||
      c.fabric.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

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

    card.innerHTML = `
      <div class="card-thumb-wrap">
        <img class="card-thumb" src="${cat.cover}" alt="${cat.title}" loading="lazy" />
        <span class="badge card-theme ${cat.theme === "table" ? "badge-table" : ""}">
          ${cat.themeLabel}
        </span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${cat.title}</h3>
        ${swatchDots ? `<div class="card-swatches">${swatchDots}</div>` : ""}
        <div class="card-meta">
          <span>${cat.colorCount} Colors • ${cat.imageCount} Photos</span>
          ${cat.price ? `<span class="price-tag">${cat.price}</span>` : ""}
        </div>
      </div>
    `;
    card.addEventListener("click", () => openCatalogModal(cat));
    els.grid.appendChild(card);
  }
}

function openCatalogModal(cat) {
  state.activeCatalog = cat;
  state.activeColorIndex = "all";

  els.modalThemeBadge.textContent = cat.themeLabel;
  els.modalThemeBadge.className = `badge ${cat.theme === "table" ? "badge-table" : ""}`;
  els.modalTitle.textContent = cat.title;
  els.modalHeadline.textContent = cat.headline || "";

  if (cat.price) {
    els.modalPrice.textContent = cat.price;
    els.modalPrice.classList.remove("hidden");
  } else {
    els.modalPrice.classList.add("hidden");
  }

  els.modalWhatsappBtn.href = buildWhatsappUrl(cat);
  els.modalDescription.textContent = cat.description || "No description provided.";

  renderColorTabs();
  renderGallery();
  els.modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeCatalogModal() {
  els.modal.classList.add("hidden");
  document.body.style.overflow = "";
}

function renderColorTabs() {
  const cat = state.activeCatalog;
  els.colorTabs.innerHTML = "";

  const makeTab = (label, value, hex = "") => {
    const btn = document.createElement("button");
    btn.className = `tab-btn ${state.activeColorIndex === value ? "active" : ""}`;
    if (hex) {
      btn.innerHTML = `<span class="swatch-dot" style="background:${hex}"></span> ${label}`;
    } else {
      btn.textContent = label;
    }
    btn.addEventListener("click", () => {
      state.activeColorIndex = value;
      renderColorTabs();
      renderGallery();
    });
    return btn;
  };

  els.colorTabs.appendChild(makeTab(`All (${cat.imageCount})`, "all"));
  for (const color of cat.colors) {
    els.colorTabs.appendChild(
      makeTab(`${color.label} (${color.items.length})`, color.colorIndex, color.colorHex || "")
    );
  }
}

function renderGallery() {
  const cat = state.activeCatalog;
  const items = [];
  for (const color of cat.colors) {
    if (state.activeColorIndex === "all" || state.activeColorIndex === color.colorIndex) {
      for (const item of color.items) {
        items.push({ ...item, colorLabel: color.label });
      }
    }
  }

  state.lightboxItems = items;
  els.galleryGrid.innerHTML = "";

  items.forEach((item, idx) => {
    const div = document.createElement("div");
    div.className = "gallery-item";
    div.innerHTML = `
      <img src="${item.url}" alt="${cat.title} - ${item.code}" loading="lazy" />
      <span class="design-code">#${item.code}</span>
    `;
    div.addEventListener("click", () => openLightbox(idx));
    els.galleryGrid.appendChild(div);
  });
}

function openLightbox(idx) {
  state.lightboxIndex = idx;
  updateLightbox();
  els.lightbox.classList.remove("hidden");
}

function closeLightbox() {
  els.lightbox.classList.add("hidden");
}

function updateLightbox() {
  const item = state.lightboxItems[state.lightboxIndex];
  const cat = state.activeCatalog;
  if (!item || !cat) return;

  els.lightboxImg.src = item.url;
  els.lightboxImg.alt = `${cat.title} #${item.code}`;
  els.lightboxCaption.textContent = `${cat.title} (${cat.themeLabel}) — Design #${item.code}`;
  els.lightboxWhatsapp.href = buildWhatsappUrl(cat, item.code);
}

function stepLightbox(delta) {
  if (state.lightboxItems.length === 0) return;
  state.lightboxIndex =
    (state.lightboxIndex + delta + state.lightboxItems.length) % state.lightboxItems.length;
  updateLightbox();
}

// Event bindings
els.themeTabs.forEach((btn) => {
  btn.addEventListener("click", () => {
    els.themeTabs.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeTheme = btn.dataset.theme;
    renderCatalogGrid();
  });
});

els.searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderCatalogGrid();
});

els.modalClose.addEventListener("click", closeCatalogModal);
els.modalBackdrop.addEventListener("click", closeCatalogModal);
els.lightboxClose.addEventListener("click", closeLightbox);
els.lightboxPrev.addEventListener("click", () => stepLightbox(-1));
els.lightboxNext.addEventListener("click", () => stepLightbox(1));

document.addEventListener("keydown", (e) => {
  if (!els.lightbox.classList.contains("hidden")) {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  } else if (!els.modal.classList.contains("hidden") && e.key === "Escape") {
    closeCatalogModal();
  }
});

async function init() {
  try {
    const res = await fetch(`data/catalogs.json?t=${Date.now()}`);
    if (!res.ok) throw new Error("catalogs.json not found");
    const data = await res.json();
    state.catalogs = data.catalogs || [];
    const updated = data.updatedAt ? new Date(data.updatedAt).toLocaleString("en-IN") : "";
    els.syncStatus.textContent = `${state.catalogs.length} Catalogs${updated ? ` • Updated ${updated}` : ""}`;
    renderCatalogGrid();
  } catch {
    els.syncStatus.textContent = "Awaiting first sync";
    els.empty.classList.remove("hidden");
  }
}

init();
