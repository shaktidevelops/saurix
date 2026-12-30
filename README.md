<div align="center">

<!-- Royal Hero Banner -->
<img src="./assets/banner.svg" alt="Saurix — Saurashtra Sarees Digital Catalog Engine" width="100%" />

<br /><br />

<!-- Official App Icon + Brand Logo + Shakti Develops Signature -->
<img src="./assets/saurix-icon.png" alt="Saurix Official App Icon" width="112" />
&nbsp;&nbsp;&nbsp;&nbsp;
<img src="./public/assets/logo.jpg" alt="Saurashtra Sarees — Make Occasion Better" width="260" />
&nbsp;&nbsp;&nbsp;&nbsp;
<img src="./assets/signature.svg" alt="SHAKTI | DEVELOPS Official Signature" width="250" />

<br /><br />

<!-- Animated Typing Tagline -->
<a href="https://cat.saurashtrasarees.com">
  <img src="https://readme-typing-svg.demolab.com?font=Cormorant+Garamond&weight=700&size=24&duration=2800&pause=1000&color=7D1118&center=true&vCenter=true&width=760&lines=Make+Occasion+Better+%E2%9C%A8;Google+Drive+%E2%86%92+%3C290KB+WebP+%E2%86%92+GitHub+Pages+%F0%9F%9A%80;Model+Shoot+%26+Table+Shoot+Collections+%F0%9F%91%97;1-Click+Sync+Now+%E2%80%A2+PDF+Lookbooks+%E2%80%A2+WhatsApp+Bag+%F0%9F%92%AC" alt="Animated Tagline" />
</a>

<br />

<!-- Primary Status & Action Badges -->
<p>
  <a href="https://cat.saurashtrasarees.com"><img src="https://img.shields.io/badge/Live%20Portal-cat.saurashtrasarees.com-7d1118?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live Portal" /></a>
  <img src="https://img.shields.io/badge/Engineered%20By-Shakti%20Develops-0F2C59?style=for-the-badge&logo=sparkles&logoColor=FBBF24" alt="Shakti Develops" />
  <a href="https://wa.me/919879471039"><img src="https://img.shields.io/badge/WhatsApp-%2B91%2098794%2071039-1b8f48?style=for-the-badge&logo=whatsapp&logoColor=white" alt="WhatsApp" /></a>
</p>

<!-- Tech Stack Badges -->
<p>
  <img src="https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 20" />
  <img src="https://img.shields.io/badge/Sharp-WebP%20%3C290KB-99CC00?style=flat-square&logo=sharp&logoColor=black" alt="Sharp WebP" />
  <img src="https://img.shields.io/badge/Google%20Drive%20API-v3-4285F4?style=flat-square&logo=googledrive&logoColor=white" alt="Google Drive API" />
  <img src="https://img.shields.io/badge/GitHub%20Pages-Auto%20Deploy-222222?style=flat-square&logo=githubpages&logoColor=white" alt="GitHub Pages" />
  <img src="https://img.shields.io/badge/PWA-Installable-7d1118?style=flat-square&logo=pwa&logoColor=white" alt="PWA Ready" />
  <img src="https://img.shields.io/badge/Nightly%20Sync-2%3A15%20AM%20IST-D97706?style=flat-square&logo=githubactions&logoColor=white" alt="Nightly Sync" />
  <img src="https://img.shields.io/badge/jsPDF-Lookbook%20Export-C69749?style=flat-square" alt="PDF Lookbook" />
</p>

<br />

[✨ Features](#-feature-showcase) • [🏗️ Architecture](#-architecture) • [🗂️ Drive Structure](#-google-drive-structure-portal-sellers) • [⚡ Sync & Deploy](#-1-click-sync-now--auto-deploy-github-pages) • [🎨 Brand Palette](#-brand-identity--visual-palette) • [⌨️ Shortcuts](#%EF%B8%8F-keyboard-shortcuts) • [📍 Showroom](#-saurashtra-sarees--surat-showroom)

</div>

---

## ✨ What is Saurix?

**Saurix** is the automated digital saree catalog & lookbook engine built for **Saurashtra Sarees** (`cat.saurashtrasarees.com`) under the **Shakti Develops** initiative.

Drop raw 2–10 MB shoot photos and a WhatsApp-style `.txt` description into **Google Drive**, and Saurix automatically compresses, groups, indexes, and publishes a fast, mobile-first storefront with **zero hosting cost**.

---

## 🚀 Feature Showcase

| Feature | What It Does |
| :--- | :--- |
| **🗜️ `< 290 KB` WebP Engine** | Automatically resizes (`1400px` max) and compresses every photo with `sharp` — crisp for full-screen zoom and ultra-fast on mobile data. |
| **🎭 Strict Shoot Separation** | Keeps **`Model Shoot`** and **`Table Shoot`** completely separate — even when both contain the same catalog name (e.g., `Indrani-Vol-5`), with instant cross-linking. |
| **🎨 Series & Mini-Photo Swatches** | Groups `000` cover, `101–104` → `100`, `201–204` → `200`, `301–304` → `300` (and 2-digit tens series like `01–64`) with Myntra-style mini-photo swatch strips. |
| **📝 Smart `.txt` Spec Parser** | Parses Price, Catalogue, Fabric, Body Design, Pallu, Blouse Piece, Available Shades, and Notes directly from WhatsApp-style `.txt` files. |
| **🛍️ Multi-Catalog Inquiry Bag** | Buyers shortlist multiple designs across catalogs and send one clean, pre-filled order message straight to WhatsApp (`+91 98794 71039`). |
| **📄 Branded PDF Lookbooks** | Generates A4 downloadable PDF lookbooks client-side with proper aspect ratios for instant reseller sharing. |
| **🔍 Pinch Zoom & Swipe Gallery** | Touch swipe navigation, double-tap & pinch-to-zoom lightbox, keyboard arrows, shimmer loading, and image preloading. |
| **❤️ Saved & Recently Viewed** | Persistent favorites (`localStorage`), smart fabric quick-filter pills, price-range filters, sorting, and recently viewed strip. |
| **📲 Installable Offline PWA** | Full manifest with custom `SAURIX | CAT` icons (including Android maskable & iOS touch icon) plus network-first JSON / cache-first WebP service worker. |
| **📧 Nightly Email Reports** | Runs every night at **2:15 AM IST**, detects newly compressed images, removed out-of-stock folders, and missing/₹0 prices, and emails a report. |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    Drive["📁 Google Drive\n(Portal Sellers)"] --> GHA["⚙️ GitHub Actions\n(Nightly 2:15 AM IST + 1-Click)"]
    GHA --> Sharp["🗜️ scripts/sync-drive.mjs\n(sharp → <290 KB WebP + JSON)"]
    Sharp --> Cache["💾 Actions Cache\n(catalogs + sync-state.json)"]
    Sharp --> Mail["📧 SMTP Report\n(shaktidevelops@gmail.com)"]
    Sharp --> Pages["🚀 GitHub Pages\n(Free SSL + Custom Domain)"]
    Pages --> App["📱 cat.saurashtrasarees.com\n(Installable PWA Lookbook)"]
    App --> WA["💬 WhatsApp Inquiry Bag\n(+91 98794 71039)"]
    App --> PDF["📄 Client-Side A4 PDF"]
```

---

## 🗂️ Google Drive Structure (`Portal Sellers`)

```text
📁 Portal Sellers (17va26ge5mkpJmHkY-607vhkbISf8GwfA)
├── 📁 Model Shoot (1imx6WnUPZ7xGPNASF0O06B9vDPi_5wok)
│   └── 📁 Indrani-Vol-5/
│       ├── 📄 Indrani-Vol-5.txt      ← Price, Fabric, Pallu, Shades & Description
│       ├── 🖼️ 000.jpg (optional)     ← Cover image (falls back to first image if absent)
│       ├── 🖼️ 101.jpeg ... 104.jpeg  ← 100 Series
│       ├── 🖼️ 201.jpeg ... 204.jpeg  ← 200 Series
│       ├── 🖼️ 301.jpeg ... 304.jpeg  ← 300 Series
│       └── 🎥 100.MOV / *.mp4        ← Automatically skipped
└── 📁 Table Shoot (1uR2r5PiMLv6ZUKLrCPn1vgw-bAwBquqw)
    └── 📁 Rajlaxmi-Paithani/ ...
```

> **Tip for Out-of-Stock Catalogs:** Delete the folder from Drive, move it out of `Model Shoot` / `Table Shoot`, or prefix the folder name with `_` (e.g., `_Indrani-Vol-5`). Saurix removes it automatically on the next sync and lists it in the email report.

---

## ⚡ 1-Click "Sync Now" & Auto-Deploy (GitHub Pages)

1. Open **`https://github.com/shaktidevelops/saurix`** → **Actions** tab → **Sync Drive & Deploy to GitHub Pages**.
2. Click **"Run workflow"** → **Run workflow** for an instant **1-click Sync Now**.
3. Scheduled sync runs automatically every night at **2:15 AM IST** (`45 20 * * *` UTC).

### Required GitHub Repository Secrets
Add under **Settings → Secrets and variables → Actions**:

| Secret Name | Required | Purpose |
| :--- | :---: | :--- |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | ✅ | Full JSON key of a Google Cloud Service Account with **Viewer** access to `Portal Sellers` |
| `GMAIL_APP_PASSWORD` | Optional | Gmail App Password for receiving the nightly `sync-report.txt` summary email |

### Custom Domain & Free SSL (`cat.saurashtrasarees.com`)
- **DNS Record (`saurashtrasarees.com`):** `CNAME` → Name: `cat` → Target: `shaktidevelops.github.io`
- **GitHub Pages:** Source = `GitHub Actions`, Custom domain = `cat.saurashtrasarees.com` (from `public/CNAME`), **Enforce HTTPS** enabled.

---

## 🎨 Brand Identity & Visual Palette

```text
🟥 Royal Maroon   : #7D1118 (Primary Saurashtra Sarees Heritage Tone)
🌑 Velvet Wine    : #4F080D (Deep Contrast Header, Ribbon & Footer Base)
🟨 Antique Gold   : #C69749 (Zari Borders, Dividers & Swatch Accents)
✨ Warm Champagne : #F5C451 (Crest Ring, Highlights & CTA Trim)
🤍 Ivory Silk     : #FAF6F0 (Storefront Canvas & Surface Contrast)
🟩 WhatsApp Green : #1B8F48 (1-Tap Order & Inquiry Actions)
🟦 Shakti Navy    : #0F2C59 (Shakti Develops Official Developer Accent)
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :---: | :--- |
| <kbd>/</kbd> | Focus instant catalog search |
| <kbd>←</kbd> / <kbd>→</kbd> | Previous / next design photo (PDP & zoom lightbox) |
| <kbd>Esc</kbd> | Clear search, close zoom lightbox, close Inquiry Bag, or return to storefront |

---

## 🛠️ Local Development & Testing

```bash
# 1. Install dependencies
npm install

# 2. Test sync locally using Google Drive desktop mount (first 2 catalogs per theme)
npm run sync:test

# 3. Full local sync
npm run sync:local

# 4. Preview the storefront locally
npm run preview
```

---

## 📍 Saurashtra Sarees — Surat Showroom

| | |
| :--- | :--- |
| **🏢 Address** | A-1001, Rajhans Fabrizo, Near Polaris Textile City, BRTS Road, Magob, Surat, Gujarat – 395010 |
| **🗺️ Google Maps** | [Open Location in Google Maps ↗](https://maps.app.goo.gl/Cd5GgxcKtJto6Hck8) |
| **💬 WhatsApp** | [+91 98794 71039](https://wa.me/919879471039) |
| **📖 Live Catalog** | [cat.saurashtrasarees.com](https://cat.saurashtrasarees.com) |
| **🌐 Main Website** | [www.saurashtrasarees.com](https://www.saurashtrasarees.com) |

---

<div align="center">
  <img src="./assets/footer.svg" alt="Powered by Shakti Develops" width="100%" />
</div>
