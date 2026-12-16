<div align="center">

<!-- Animated Header Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:570a0f,50:7d1118,100:c69749&height=210&section=header&text=SAURIX&fontSize=72&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Saurashtra%20Sarees%20%E2%80%A2%20Digital%20Catalog%20Engine&descAlignY=60&descSize=20" width="100%" alt="Saurix Header Banner" />

<!-- Brand Logo -->
<img src="public/assets/logo.jpg" alt="Saurashtra Sarees — Make Occasion Better" width="320" />

<br />

<!-- Animated Typing Tagline -->
<a href="https://cat.saurashtrasarees.com">
  <img src="https://readme-typing-svg.demolab.com?font=Cormorant+Garamond&weight=700&size=24&duration=3000&pause=1000&color=7D1118&center=true&vCenter=true&width=720&lines=Make+Occasion+Better+%E2%9C%A8;Google+Drive+%E2%86%92+%3C300KB+WebP+%E2%86%92+Hostinger+%F0%9F%9A%80;Model+Shoot+%26+Table+Shoot+Collections+%F0%9F%91%97;1-Click+Sync+Now+%E2%80%A2+Instant+WhatsApp+Inquiry+%F0%9F%92%AC" alt="Animated Tagline" />
</a>

<br />

<!-- Colorful Status & Stack Badges -->
![Live Portal](https://img.shields.io/badge/Live%20Portal-cat.saurashtrasarees.com-7d1118?style=for-the-badge&logo=googlechrome&logoColor=white)
![Engineered By](https://img.shields.io/badge/Engineered%20By-Shakti%20Develops-c69749?style=for-the-badge&logo=sparkles&logoColor=white)
![WhatsApp](https://img.shields.io/badge/WhatsApp-%2B91%2098794%2071039-1b8f48?style=for-the-badge&logo=whatsapp&logoColor=white)
![Image Size](https://img.shields.io/badge/WebP%20Target-%3C%20300%20KB-0ea5e9?style=for-the-badge&logo=webp&logoColor=white)
![Deploy](https://img.shields.io/badge/Hostinger-FTPS%20Auto%20Deploy-673de6?style=for-the-badge&logo=githubactions&logoColor=white)

</div>

---

## ✨ What is Saurix?

**Saurix** is the automated digital catalog engine for **Saurashtra Sarees** (`cat.saurashtrasarees.com`), built by **Shakti Develops**.  
Just drop raw 2–10 MB saree photos and a `.txt` description into **Google Drive**, and Saurix automatically:

- 🗜️ **Compresses every photo to `< 290 KB` WebP** (`1400px` max dimension) — crisp enough for **full-screen zoom** and lightweight enough to reuse as **grid thumbnails**.
- 🎭 **Keeps `Model Shoot` & `Table Shoot` strictly separate** — even when both folders contain a catalog with the exact same name (e.g., `Indrani-Vol-5`).
- 🎨 **Auto-groups color series** (`000` cover, `101–104` → Color 1, `201–204` → Color 2, `301–304` → Color 3, etc.) and ignores heavy `.MOV` / `.mp4` video files.
- 📝 **Parses WhatsApp-style `.txt` files** (Price, Catalogue, Fabric, Body Design, Pallu, Blouse Piece, Available Shades).
- 🔄 **Auto-removes out-of-stock catalogs** when deleted or prefixed with `_` in Drive.
- 💬 **1-Tap WhatsApp Inquiry** to **`+91 98794 71039`** pre-filled with the exact catalog, shoot theme, and design number.

---

## 🗂️ Google Drive Structure (`Portal Sellers`)

```text
📁 Portal Sellers (17va26ge5mkpJmHkY-607vhkbISf8GwfA)
├── 📁 Model Shoot (1imx6WnUPZ7xGPNASF0O06B9vDPi_5wok)
│   └── 📁 Indrani-Vol-5/
│       ├── 📄 Indrani-Vol-5.txt      ← Price, Fabric, Pallu, Shades & Description
│       ├── 🖼️ 000.jpg (optional)     ← Cover image (falls back to 101 if absent)
│       ├── 🖼️ 101.jpeg ... 104.jpeg  ← Color 1 Series
│       ├── 🖼️ 201.jpeg ... 204.jpeg  ← Color 2 Series
│       ├── 🖼️ 301.jpeg ... 304.jpeg  ← Color 3 Series
│       └── 🎥 100.MOV / *.mp4        ← Automatically skipped
└── 📁 Table Shoot (1uR2r5PiMLv6ZUKLrCPn1vgw-bAwBquqw)
    └── 📁 Rajlaxmi-Paithani/ ...
```

> 💡 **Tip for Out-of-Stock Catalogs:** Either delete the folder from Drive, move it out of `Model Shoot` / `Table Shoot`, or rename it with a leading underscore (e.g., `_Indrani-Vol-5`) — Saurix will remove it from the website on the next sync.

---

## ⚡ 1-Click "Sync Now" & Auto-Deploy (GitHub Actions)

1. Go to your GitHub repository → **Actions** tab → **Sync Drive & Deploy to Hostinger**.
2. Click **"Run workflow"** → **Run workflow** for an instant **1-click Sync Now**.
3. It also runs automatically every **30 minutes**.

### Required GitHub Repository Secrets
Add these under **Settings → Secrets and variables → Actions**:

| Secret Name | Value |
| :--- | :--- |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Full JSON key of a Google Cloud Service Account with **Viewer** access to `Portal Sellers` |
| `FTP_SERVER` | Your Hostinger FTP hostname (e.g. `ftp.saurashtrasarees.com` or IP from hPanel → FTP Accounts) |
| `FTP_USERNAME` | Hostinger FTP username for `cat.saurashtrasarees.com` |
| `FTP_PASSWORD` | Hostinger FTP password |
| `FTP_SERVER_DIR` | Target directory on Hostinger (e.g. `/` if FTP account is rooted at `public_html/cat/`, or `/public_html/cat/`) |

---

## 🔒 Enable Free SSL on Hostinger (No Cloudflare)

1. Log in to **Hostinger hPanel** → **Domains** → **Subdomains**.
2. Create subdomain **`cat`** for `saurashtrasarees.com` (points to `public_html/cat`).
3. Go to **Security → SSL** in hPanel.
4. Select **`cat.saurashtrasarees.com`** and click **Install SSL** (Lifetime Free Let's Encrypt SSL).
5. Turn ON **Force HTTPS** in hPanel → **SSL** so all `http://` visitors redirect to `https://cat.saurashtrasarees.com`.

---

## 🛠️ Local Development & Testing

```bash
# 1. Install dependencies
npm install

# 2. Test sync locally using your Google Drive desktop mount (first 2 catalogs per theme)
npm run sync:test

# 3. Full local sync
npm run sync:local

# 4. Preview the website locally
npm run preview
```

---

## 📍 Saurashtra Sarees — Surat Showroom

- 🏢 **Address:** A-1001, Rajhans Fabrizo, Near Polaris Textile City, BRTS Road, Magob, Surat, Gujarat – 395010
- 🗺️ **Google Maps:** [Open Location in Google Maps](https://maps.app.goo.gl/Cd5GgxcKtJto6Hck8)
- 💬 **WhatsApp Inquiries:** [+91 98794 71039](https://wa.me/919879471039)
- 🌐 **Main Website:** [www.saurashtrasarees.com](https://www.saurashtrasarees.com)

---

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:c69749,50:7d1118,100:570a0f&height=110&section=footer&text=Engineered%20by%20Shakti%20Develops&fontSize=18&fontColor=ffffff&fontAlignY=65" width="100%" alt="Shakti Develops Footer" />
</div>
