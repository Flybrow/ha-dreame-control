// Captures du mode démo (logement fictif) : contrôle visuel de chaque onglet et
// images du README, en français (assets/) et en anglais (assets/en/).
//
//   npm run build && BROWSER="<chemin de Chrome ou Edge>" npm run shots
//   (SHOTS_DIR=<dossier> pour écrire ailleurs que dans assets/)
//
// Les erreurs JavaScript de la page sont affichées : une capture sans erreur et
// regardée à l'œil fait partie des vérifications avant chaque commit.

import { createServer } from "node:http";
import { mkdir, readFile, rename, rm } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const DEMO = fileURLToPath(new URL(".", import.meta.url));
// SHOTS_DIR : écrire ailleurs (contrôle sans toucher aux images du README).
const ASSETS = process.env.SHOTS_DIR ? resolve(process.env.SHOTS_DIR) : resolve(DEMO, "../../assets");
const BUNDLE_DIR = resolve(DEMO, "../../custom_components/dreame_control/control/www");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".json": "application/json" };

// nom, paramètres de la démo, largeur, hauteur, vue 3D
const SHOTS = [
  ["clean-dark", "dark=1&rooms=2,4", 1280, 760],
  ["editor-dark", "dark=1&tab=1&tool=1", 1280, 760],
  ["planning-light", "dark=0&tab=2", 1280, 760],
  ["settings-dark", "dark=1&tab=3", 1280, 760],
  ["phone-light", "dark=0&narrow=1", 390, 844],
  ["3d-dark", "dark=1&rooms=2,4", 1280, 760, true],
  ["tile-light", "dark=0&tile=1", 420, 140],
];

/** Dans la page : vrai quand la carte est peinte (canvas non vide), la tuile affichée, ou
 *  un onglet sans carte (Réglages, Entretien) affiché. */
function rendered(tile) {
  const find = (root, selector) => {
    const hit = root.querySelector(selector);
    if (hit) return hit;
    for (const el of root.querySelectorAll("*")) {
      const inner = el.shadowRoot && find(el.shadowRoot, selector);
      if (inner) return inner;
    }
    return null;
  };
  if (tile) return !!find(document, "ha-card .head");
  const canvas = find(document, "canvas.base");
  if (canvas) return canvas.width > 1;
  return !!find(document, ".content.no-map");
}

/** Dans la page, après la mise en situation : liste des écarts avec ce qui est demandé
 *  (onglet actif, carte réellement peinte et pas d'une seule couleur). */
function checkShown(tab, tile) {
  const find = (root, selector) => {
    const hit = root.querySelector(selector);
    if (hit) return hit;
    for (const el of root.querySelectorAll("*")) {
      const inner = el.shadowRoot && find(el.shadowRoot, selector);
      if (inner) return inner;
    }
    return null;
  };
  const issues = [];
  if (tab) {
    const selected = find(document, `[role="tablist"] [role="tab"]:nth-child(${tab + 1})`);
    if (selected?.getAttribute("aria-selected") !== "true") issues.push(`onglet ${tab} non affiché`);
  }
  if (tile || find(document, ".content.no-map")) return issues;
  const canvas = find(document, "canvas.base");
  if (!canvas) return [...issues, "carte absente"];
  const { width, height } = canvas;
  const data = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  const colors = new Set();
  // Échantillon sur une grille : une carte peinte a plusieurs couleurs (pièces, murs, fond).
  for (let y = 0; y < height && colors.size < 4; y += Math.max(1, Math.floor(height / 40))) {
    for (let x = 0; x < width && colors.size < 4; x += Math.max(1, Math.floor(width / 40))) {
      const i = (y * width + x) * 4;
      colors.add(`${data[i]},${data[i + 1]},${data[i + 2]},${data[i + 3]}`);
    }
  }
  if (colors.size < 3) issues.push("carte vide (canvas d'une seule couleur)");
  return issues;
}

/** Chemin servi, ou undefined s'il sortirait du dossier autorisé (« ..%2f »). */
const inside = (root, relative) => {
  const path = resolve(root, "." + sep + relative);
  return path === root || path.startsWith(root + sep) ? path : undefined;
};

const server = createServer(async (req, res) => {
  let url;
  try {
    url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  // Bundle de l'intégration, servi comme par Home Assistant (vérification de mise à jour).
  const path = url.startsWith("/dreame_control_static/")
    ? inside(resolve(BUNDLE_DIR), url.slice("/dreame_control_static/".length))
    : inside(resolve(DEMO), url.replace(/^\/$/, "/index.html"));
  if (!path) {
    res.writeHead(403).end();
    return;
  }
  let body;
  try {
    body = await readFile(path);
  } catch {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
  res.end(body);
}).listen(0, "127.0.0.1");
// Écoute locale seulement (pas sur le réseau) ; port connu une fois l'écoute prête.
await once(server, "listening");
const port = server.address().port;

const browser = await puppeteer.launch({ executablePath: process.env.BROWSER, headless: true });
let failed = false;
for (const lang of ["fr", "en"]) {
  const dir = lang === "fr" ? ASSETS : join(ASSETS, lang);
  await mkdir(dir, { recursive: true });
  for (const [name, query, width, height, tilt] of SHOTS) {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 2 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    // Erreur signalée par l'interface elle-même (console.error) : capture invalide aussi.
    // Les échecs de chargement y sont déjà traités, avec leur adresse, par les contrôles réseau.
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errors.push(`console : ${m.text()}`);
    });
    // Fichier manquant (demo.js non construit…) ou requête refusée : capture invalide.
    page.on("requestfailed", (r) => {
      // Vérification de mise à jour : seul l'ETag est lu, le transfert est annulé exprès.
      if (r.failure()?.errorText === "net::ERR_ABORTED" && r.url().includes("/dreame_control_static/")) return;
      errors.push(`requête en échec : ${r.url()} (${r.failure()?.errorText})`);
    });
    page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("/favicon.ico") && errors.push(`HTTP ${r.status()} : ${r.url()}`));
    await page.evaluateOnNewDocument((t) => localStorage.setItem("dreame_control.tilt.demo", t ? "1" : "0"), !!tilt);
    await page.goto(`http://localhost:${port}/index.html?static=1&lang=${lang}&${query}`, { waitUntil: "networkidle0" });
    // Attendre que l'interface soit réellement dessinée (carte peinte, ou tuile affichée).
    try {
      await page.waitForFunction(rendered, { timeout: 15_000, polling: 200 }, query.includes("tile=1"));
    } catch {
      errors.push("interface non dessinée après 15 s");
    }
    // Onglet, outil et sélection demandés par la démo (appliqués après un court délai).
    await new Promise((r) => setTimeout(r, 1500));
    const tab = Number(new URLSearchParams(query).get("tab") ?? 0);
    errors.push(...(await page.evaluate(checkShown, tab, query.includes("tile=1"))));
    // Capture écrite à côté, puis mise en place seulement si tout s'est bien passé :
    // une page en erreur ne remplace jamais une bonne image du README.
    const target = join(dir, `${name}.png`);
    const draft = join(dir, `.${name}.tmp.png`);
    await page.screenshot({ path: draft });
    await page.close();
    if (errors.length) {
      failed = true;
      await rm(draft, { force: true });
      console.error(`${lang}/${name} : ${errors.join(" | ")}`);
    } else {
      await rename(draft, target);
      console.log(`${lang}/${name}`);
    }
  }
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
