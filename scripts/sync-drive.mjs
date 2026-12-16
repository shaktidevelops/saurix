import fs from "node:fs/promises";
import path from "node:path";
import { google } from "googleapis";
import sharp from "sharp";

const THEMES = [
  {
    id: "model",
    label: "Model Shoot",
    shortLabel: "Model",
    driveFolderId: process.env.MODEL_SHOOT_FOLDER_ID || "1imx6WnUPZ7xGPNASF0O06B9vDPi_5wok",
    localDirName: "Model Shoot",
  },
  {
    id: "table",
    label: "Table Shoot",
    shortLabel: "Table",
    driveFolderId: process.env.TABLE_SHOOT_FOLDER_ID || "1uR2r5PiMLv6ZUKLrCPn1vgw-bAwBquqw",
    localDirName: "Table Shoot",
  },
];

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MAX_BYTES = 290 * 1024; // Strictly under 300 KB for both thumbnail & full-screen zoom
const MAX_DIM = 1400;

const SAREE_PALETTE = [
  { name: "Maroon", hex: "#7A1C24", rgb: [122, 28, 36] },
  { name: "Wine", hex: "#5C1B33", rgb: [92, 27, 51] },
  { name: "Crimson Red", hex: "#B91C1C", rgb: [185, 28, 28] },
  { name: "Rani Pink", hex: "#C81D77", rgb: [200, 29, 119] },
  { name: "Baby Pink", hex: "#F4A4C0", rgb: [244, 164, 192] },
  { name: "Peach", hex: "#F3A683", rgb: [243, 166, 131] },
  { name: "Coral", hex: "#E66767", rgb: [230, 103, 103] },
  { name: "Orange", hex: "#E67E22", rgb: [230, 126, 34] },
  { name: "Rust", hex: "#A04020", rgb: [160, 64, 32] },
  { name: "Mustard", hex: "#D4A017", rgb: [212, 160, 23] },
  { name: "Haldi Yellow", hex: "#F4C430", rgb: [244, 196, 48] },
  { name: "Gold", hex: "#C69749", rgb: [198, 151, 73] },
  { name: "Mehendi", hex: "#6E7B3B", rgb: [110, 123, 59] },
  { name: "Parrot Green", hex: "#58B149", rgb: [88, 177, 73] },
  { name: "Bottle Green", hex: "#145A32", rgb: [20, 90, 50] },
  { name: "Pista Green", hex: "#A3C9A8", rgb: [163, 201, 168] },
  { name: "Teal", hex: "#0E7490", rgb: [14, 116, 144] },
  { name: "Rama Green", hex: "#138D75", rgb: [19, 141, 117] },
  { name: "Sky Blue", hex: "#60A5FA", rgb: [96, 165, 250] },
  { name: "Royal Blue", hex: "#1D4ED8", rgb: [29, 78, 216] },
  { name: "Navy Blue", hex: "#1E2952", rgb: [30, 41, 82] },
  { name: "Lavender", hex: "#B59AD8", rgb: [181, 154, 216] },
  { name: "Purple", hex: "#6B21A8", rgb: [107, 33, 168] },
  { name: "Beige", hex: "#D6C5B3", rgb: [214, 197, 179] },
  { name: "Ivory", hex: "#EFE8DC", rgb: [239, 232, 220] },
  { name: "Brown", hex: "#6F4E37", rgb: [111, 78, 55] },
  { name: "Grey", hex: "#7F8C8D", rgb: [127, 140, 141] },
  { name: "Black", hex: "#1F1D1C", rgb: [31, 29, 28] },
];

function rgbToLab(r, g, b) {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const x = (srgb[0] * 0.4124 + srgb[1] * 0.3576 + srgb[2] * 0.1805) / 0.95047;
  const y = (srgb[0] * 0.2126 + srgb[1] * 0.7152 + srgb[2] * 0.0722) / 1.0;
  const z = (srgb[0] * 0.0193 + srgb[1] * 0.1192 + srgb[2] * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

const PALETTE_LAB = SAREE_PALETTE.map((c) => ({
  ...c,
  lab: rgbToLab(c.rgb[0], c.rgb[1], c.rgb[2]),
}));

/**
 * Samples the center-lower saree region, filters out neutral studio/wall pixels
 * when chromatic fabric pixels exist, and weights by saturation in CIE L*a*b*.
 */
async function detectSareeColor(imageBuffer) {
  try {
    const meta = await sharp(imageBuffer).metadata();
    const w = meta.width || 400;
    const h = meta.height || 400;
    const left = Math.floor(w * 0.28);
    const top = Math.floor(h * 0.35);
    const width = Math.max(10, Math.floor(w * 0.44));
    const height = Math.max(10, Math.floor(h * 0.42));

    const { data, info } = await sharp(imageBuffer)
      .extract({ left, top, width, height })
      .resize(48, 48, { fit: "fill" })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const chromatic = [];
    const allPixels = [];

    for (let i = 0; i < data.length; i += info.channels) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lab = rgbToLab(r, g, b);
      const chroma = Math.hypot(lab[1], lab[2]);
      allPixels.push({ lab, chroma });

      // Exclude studio white walls (L > 86, low chroma) & neutral grey backgrounds
      if (chroma >= 14 && lab[0] >= 12 && lab[0] <= 88) {
        chromatic.push({ lab, chroma });
      }
    }

    const pool = chromatic.length >= allPixels.length * 0.15 ? chromatic : allPixels;
    if (pool.length === 0) return { colorName: "", colorHex: "" };

    // Chroma-weighted average in CIE L*a*b*
    let sumW = 0;
    let sumL = 0;
    let sumA = 0;
    let sumB = 0;
    for (const p of pool) {
      const weight = pool === chromatic ? p.chroma : 1;
      sumW += weight;
      sumL += p.lab[0] * weight;
      sumA += p.lab[1] * weight;
      sumB += p.lab[2] * weight;
    }

    const targetLab = [sumL / sumW, sumA / sumW, sumB / sumW];

    let best = PALETTE_LAB[0];
    let bestDist = Infinity;
    for (const candidate of PALETTE_LAB) {
      const dl = targetLab[0] - candidate.lab[0];
      const da = targetLab[1] - candidate.lab[1];
      const db = targetLab[2] - candidate.lab[2];
      const dist = dl * dl + da * da + db * db;
      if (dist < bestDist) {
        bestDist = dist;
        best = candidate;
      }
    }

    return { colorName: best.name, colorHex: best.hex };
  } catch {
    return { colorName: "", colorHex: "" };
  }
}

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const CATALOGS_OUT_DIR = path.join(PUBLIC_DIR, "catalogs");
const DATA_OUT_DIR = path.join(PUBLIC_DIR, "data");
const STATE_PATH = path.join(DATA_OUT_DIR, "sync-state.json");
const CATALOGS_JSON_PATH = path.join(DATA_OUT_DIR, "catalogs.json");

function parseArgs(argv) {
  const args = { localRoot: null, limit: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--local" && argv[i + 1]) {
      args.localRoot = argv[++i];
    } else if (argv[i] === "--limit" && argv[i + 1]) {
      args.limit = Number(argv[++i]) || null;
    }
  }
  return args;
}

function slugify(name) {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Compresses an image buffer to a single crisp WebP under MAX_BYTES (290 KB),
 * used for both grid thumbnails and full-screen lightbox zoom.
 */
async function compressToWebp(inputBuffer) {
  const attempts = [
    { width: MAX_DIM, quality: 80 },
    { width: MAX_DIM, quality: 70 },
    { width: MAX_DIM, quality: 60 },
    { width: 1150, quality: 58 },
    { width: 960, quality: 52 },
  ];

  let lastBuf = null;
  for (const { width, quality } of attempts) {
    const buf = await sharp(inputBuffer)
      .rotate()
      .resize({ width, height: width, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toBuffer();

    lastBuf = buf;
    if (buf.length <= MAX_BYTES) {
      return buf;
    }
  }
  return lastBuf;
}

/**
 * Parses WhatsApp-style catalog .txt files (e.g. Indrani-Vol-5.txt, Mohini-Vol-14.txt).
 * Extracts price ("Price:", "Price Only:", "Rate:"), structured specs, and clean prose.
 */
function parseCatalogText(rawText, fallbackName) {
  const text = (rawText || "").replace(/\r\n/g, "\n").trim();
  if (!text) {
    return {
      title: fallbackName,
      headline: "",
      price: "",
      priceNum: null,
      fabric: "",
      bodyDesign: "",
      pallu: "",
      blouse: "",
      shades: "",
      note: "",
      description: "",
    };
  }

  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const cleanLine = (l) => l.replace(/^\*+|\*+$/g, "").trim();

  const extractAfterColon = (pattern) => {
    for (const line of lines) {
      const stripped = cleanLine(line);
      const match = stripped.match(pattern);
      if (match) {
        return cleanLine(match[1]);
      }
    }
    return "";
  };

  const headline = cleanLine(lines[0] || "");
  let price = extractAfterColon(/(?:wholesale\s*)?(?:price|rate)(?:\s*only)?\s*[:\-–]\s*(.+)/i);
  if (price) {
    const cleanPriceMatch = price.match(/((?:₹|rs\.?)\s*\d[\d,]*(?:\s*\/-)?|\d[\d,]*(?:\s*\/-))/i);
    if (cleanPriceMatch) {
      price = cleanPriceMatch[1].replace(/\s+/g, " ").trim();
    }
  } else {
    for (const line of lines) {
      const m = cleanLine(line).match(/((?:₹|rs\.?)\s*\d[\d,]*(?:\s*\/-)?)/i);
      if (m) {
        price = m[1].trim();
        break;
      }
    }
  }

  let priceNum = null;
  if (price) {
    const numMatch = price.replace(/,/g, "").match(/(\d{2,6})/);
    if (numMatch) {
      priceNum = parseInt(numMatch[1], 10);
    }
  }

  const catalogueName = extractAfterColon(/catalog(?:ue)?\s*[:\-–]\s*(.+)/i);
  const fabric = extractAfterColon(/fabric\s*[:\-–]\s*(.+)/i);
  const bodyDesign = extractAfterColon(/body\s*design\s*[:\-–]\s*(.+)/i);
  const pallu = extractAfterColon(/pallu\s*[:\-–]\s*(.+)/i);
  const blouse = extractAfterColon(/blouse(?:\s*piece)?\s*[:\-–]\s*(.+)/i);
  const shades = extractAfterColon(/(?:available\s*)?shades?\s*[:\-–]\s*(.+)/i);
  const note = extractAfterColon(/note\s*[:\-–]\s*(.+)/i);

  return {
    title: catalogueName || fallbackName,
    headline,
    price,
    priceNum,
    fabric,
    bodyDesign,
    pallu,
    blouse,
    shades,
    note,
    description: text,
  };
}

/**
 * Groups images into cover (000) and color series:
 * - 3/4-digit series (101..1401): grouped by hundreds (1xx -> Color 1, 2xx -> Color 2, etc.)
 * - 2-digit series (01..64, e.g. Mohini-Vol-3/4): grouped by tens (0x -> Color 1, 1x -> Color 2, etc.)
 * Also extracts optional color/part labels from filenames like 101_Purple or 01_TBlue.
 */
function organizeImages(images) {
  let cover = null;
  const colorMap = new Map();
  const colorNameMap = new Map();
  const other = [];

  const sorted = [...images].sort((a, b) =>
    a.baseName.localeCompare(b.baseName, undefined, { numeric: true })
  );

  // Detect if this catalog uses 2-digit tens grouping (e.g. Mohini-Vol-3 / Mohini-Vol-4)
  const hasHundreds = sorted.some((img) => {
    const m = img.baseName.match(/^(\d+)/);
    return m && parseInt(m[1], 10) >= 100;
  });

  for (const img of sorted) {
    if (/^0+$/.test(img.baseName)) {
      cover = img.url;
      continue;
    }

    const numMatch = img.baseName.match(/^(\d+)(?:_(.+))?$/);
    if (numMatch) {
      const num = parseInt(numMatch[1], 10);
      const suffixLabel = numMatch[2] ? numMatch[2].replace(/_/g, " ").trim() : "";
      const colorGroup = hasHundreds
        ? Math.floor(num / 100)
        : Math.floor(num / 10) + 1;

      if (colorGroup >= 1) {
        if (!colorMap.has(colorGroup)) {
          colorMap.set(colorGroup, []);
        }
        if (suffixLabel && !colorNameMap.has(colorGroup)) {
          colorNameMap.set(colorGroup, { name: suffixLabel, hex: img.colorHex || "" });
        } else if (img.colorName && !colorNameMap.has(colorGroup)) {
          colorNameMap.set(colorGroup, { name: img.colorName, hex: img.colorHex || "" });
        }
        colorMap.get(colorGroup).push({
          code: img.baseName,
          url: img.url,
        });
        continue;
      }
    }

    other.push({ code: img.baseName, url: img.url });
  }

  const colors = [...colorMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([groupNum, items]) => ({
      colorIndex: groupNum,
      label: String(groupNum * 100),
      items,
    }));

  if (other.length > 0) {
    colors.push({
      colorIndex: 999,
      label: "More Designs",
      items: other,
    });
  }

  // Fallback cover if 000.* is not present
  if (!cover && colors.length > 0 && colors[0].items.length > 0) {
    cover = colors[0].items[0].url;
  }

  return { cover, colors };
}

async function createDriveClient() {
  let credentials;
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  } else {
    const keyPath = path.join(ROOT_DIR, "service-account.json");
    const raw = await fs.readFile(keyPath, "utf8");
    credentials = JSON.parse(raw);
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });
  return google.drive({ version: "v3", auth });
}

async function listDriveChildren(drive, folderId, mimeFilter = null) {
  const files = [];
  let pageToken = undefined;
  const qParts = [`'${folderId}' in parents`, "trashed = false"];
  if (mimeFilter) {
    qParts.push(mimeFilter);
  }

  do {
    const res = await drive.files.list({
      q: qParts.join(" and "),
      fields: "nextPageToken, files(id, name, mimeType, modifiedTime, md5Checksum, size)",
      pageSize: 1000,
      pageToken,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });
    files.push(...(res.data.files || []));
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  return files;
}

async function downloadDriveFile(drive, fileId) {
  const res = await drive.files.get(
    { fileId, alt: "media", supportsAllDrives: true },
    { responseType: "arraybuffer" }
  );
  return Buffer.from(res.data);
}

async function loadState() {
  try {
    const raw = await fs.readFile(STATE_PATH, "utf8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function cleanupRemovedCatalogs(themeId, activeSlugs) {
  const themeOutDir = path.join(CATALOGS_OUT_DIR, themeId);
  try {
    const entries = await fs.readdir(themeOutDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && !activeSlugs.has(entry.name)) {
        await fs.rm(path.join(themeOutDir, entry.name), { recursive: true, force: true });
        console.log(`Removed out-of-stock/deleted catalog: ${themeId}/${entry.name}`);
      }
    }
  } catch {
    // Directory may not exist yet
  }
}

async function cleanupRemovedImages(catalogOutDir, activeFiles) {
  try {
    const entries = await fs.readdir(catalogOutDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && !activeFiles.has(entry.name)) {
        await fs.rm(path.join(catalogOutDir, entry.name), { force: true });
      }
    }
  } catch {
    // Ignore
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const isLocal = Boolean(args.localRoot);
  const drive = isLocal ? null : await createDriveClient();

  await fs.mkdir(CATALOGS_OUT_DIR, { recursive: true });
  await fs.mkdir(DATA_OUT_DIR, { recursive: true });

  const prevState = await loadState();
  const nextState = {};
  const allCatalogs = [];
  const reportChanges = { compressed: [], removed: [], zeroPrice: [] };

  for (const theme of THEMES) {
    console.log(`\n=== Syncing ${theme.label} ===`);
    let folders = [];

    if (isLocal) {
      const themeLocalDir = path.join(args.localRoot, theme.localDirName);
      const entries = await fs.readdir(themeLocalDir, { withFileTypes: true });
      folders = entries
        .filter((e) => e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith("."))
        .map((e) => ({
          id: path.join(themeLocalDir, e.name),
          name: e.name,
        }));
    } else {
      const driveFolders = await listDriveChildren(
        drive,
        theme.driveFolderId,
        "mimeType = 'application/vnd.google-apps.folder'"
      );
      folders = driveFolders.filter(
        (f) => !f.name.startsWith("_") && !f.name.startsWith(".")
      );
    }

    folders.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (args.limit) {
      folders = folders.slice(0, args.limit);
    }

    const activeSlugs = new Set();

    for (const folder of folders) {
      const slug = slugify(folder.name);
      if (!slug) continue;
      activeSlugs.add(slug);

      const catalogOutDir = path.join(CATALOGS_OUT_DIR, theme.id, slug);
      await fs.mkdir(catalogOutDir, { recursive: true });

      let files = [];
      if (isLocal) {
        const entries = await fs.readdir(folder.id, { withFileTypes: true });
        for (const entry of entries) {
          if (!entry.isFile()) continue;
          const fullPath = path.join(folder.id, entry.name);
          const stat = await fs.stat(fullPath);
          files.push({
            id: fullPath,
            name: entry.name,
            modifiedTime: stat.mtime.toISOString(),
            md5Checksum: String(stat.size),
          });
        }
      } else {
        files = await listDriveChildren(drive, folder.id);
      }

      const txtFile = files.find((f) => path.extname(f.name).toLowerCase() === ".txt");
      let rawTxt = "";
      if (txtFile) {
        if (isLocal) {
          rawTxt = await fs.readFile(txtFile.id, "utf8");
        } else {
          const buf = await downloadDriveFile(drive, txtFile.id);
          rawTxt = buf.toString("utf8");
        }
      }
      const meta = parseCatalogText(rawTxt, folder.name);

      const imageFiles = files.filter((f) =>
        IMAGE_EXTS.has(path.extname(f.name).toLowerCase())
      );

      const processedImages = [];
      const activeImageNames = new Set();

      for (const imgFile of imageFiles) {
        const ext = path.extname(imgFile.name);
        const baseName = path.basename(imgFile.name, ext);
        const outFileName = `${baseName}.webp`;
        const outFilePath = path.join(catalogOutDir, outFileName);
        const stateKey = `${theme.id}/${slug}/${outFileName}`;
        activeImageNames.add(outFileName);

        const prev = prevState[stateKey];
        let exists = false;
        try {
          await fs.access(outFilePath);
          exists = true;
        } catch {
          exists = false;
        }

        const isUnchanged =
          exists &&
          prev &&
          prev.modifiedTime === imgFile.modifiedTime &&
          prev.md5Checksum === imgFile.md5Checksum;

        if (!isUnchanged) {
          const rawBuf = isLocal
            ? await fs.readFile(imgFile.id)
            : await downloadDriveFile(drive, imgFile.id);
          const webpBuf = await compressToWebp(rawBuf);
          await fs.writeFile(outFilePath, webpBuf);
          reportChanges.compressed.push(`${theme.id}/${slug}/${outFileName} (${(webpBuf.length / 1024).toFixed(1)} KB)`);
          console.log(
            `  [compressed] ${theme.id}/${slug}/${outFileName} -> ${(webpBuf.length / 1024).toFixed(1)} KB`
          );
        }

        nextState[stateKey] = {
          modifiedTime: imgFile.modifiedTime,
          md5Checksum: imgFile.md5Checksum,
        };

        processedImages.push({
          baseName,
          url: `catalogs/${theme.id}/${slug}/${outFileName}`,
        });
      }

      await cleanupRemovedImages(catalogOutDir, activeImageNames);

      if (processedImages.length === 0) {
        continue;
      }

      const { cover, colors } = organizeImages(processedImages);
      const totalImages = colors.reduce((sum, c) => sum + c.items.length, 0);

      if (!meta.price || meta.priceNum === 0) {
        reportChanges.zeroPrice.push(`${theme.label} / ${folder.name}`);
      }

      allCatalogs.push({
        id: `${theme.id}--${slug}`,
        theme: theme.id,
        themeLabel: theme.label,
        shootShort: theme.shortLabel,
        slug,
        folderName: folder.name,
        driveUrl: isLocal ? "" : `https://drive.google.com/drive/folders/${folder.id}`,
        title: meta.title,
        headline: meta.headline,
        price: meta.price,
        priceNum: meta.priceNum,
        fabric: meta.fabric,
        bodyDesign: meta.bodyDesign,
        pallu: meta.pallu,
        blouse: meta.blouse,
        shades: meta.shades,
        note: meta.note,
        description: meta.description,
        cover,
        colorCount: colors.length,
        imageCount: totalImages,
        colors,
      });
    }

    if (!args.limit) {
      await cleanupRemovedCatalogs(theme.id, activeSlugs);
    }
  }

  const output = {
    updatedAt: new Date().toISOString(),
    whatsappNumber: "919879471039",
    themes: THEMES.map((t) => ({ id: t.id, label: t.label })),
    catalogs: allCatalogs,
  };

  await fs.writeFile(STATE_PATH, JSON.stringify(nextState, null, 2));
  await fs.writeFile(CATALOGS_JSON_PATH, JSON.stringify(output, null, 2));

  const istNow = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const reportLines = [
    `Saurix Nightly Sync Report (${istNow} IST)`,
    `==================================================`,
    `Total Catalogs Live: ${allCatalogs.length}`,
    `  - Model Shoot: ${allCatalogs.filter((c) => c.theme === "model").length}`,
    `  - Table Shoot: ${allCatalogs.filter((c) => c.theme === "table").length}`,
    ``,
    `New / Updated Images Compressed: ${reportChanges.compressed.length}`,
    ...reportChanges.compressed.slice(0, 50).map((x) => `  + ${x}`),
    reportChanges.compressed.length > 50 ? `  ... and ${reportChanges.compressed.length - 50} more` : "",
    ``,
    `Catalogs with Missing / 00/- Price: ${reportChanges.zeroPrice.length}`,
    ...reportChanges.zeroPrice.map((x) => `  ! ${x}`),
    ``,
    `Live URL: https://cat.saurashtrasarees.com`,
  ].filter((l) => l !== "");
  await fs.writeFile(path.join(ROOT_DIR, "sync-report.txt"), reportLines.join("\n"));

  console.log(`\nDone! Synced ${allCatalogs.length} catalogs to ${CATALOGS_JSON_PATH}`);
}

main().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
