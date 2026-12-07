// Captures du mode démo (logement fictif) : contrôle visuel de chaque onglet et
// images du README, en français (assets/) et en anglais (assets/en/).
//
//   npm run build && BROWSER="<chemin de Chrome ou Edge>" npm run shots
//
// Les erreurs JavaScript de la page sont affichées : une capture sans erreur et
// regardée à l'œil fait partie des vérifications avant chaque commit.

import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const DEMO = fileURLToPath(new URL(".", import.meta.url));
const ASSETS = resolve(DEMO, "../../assets");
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

const server = createServer(async (req, res) => {
  const path = join(DEMO, decodeURIComponent(new URL(req.url, "http://x").pathname.replace(/^\/$/, "/index.html")));
  let body;
  try {
    body = await readFile(path);
  } catch {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
  res.end(body);
}).listen(0);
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
    await page.evaluateOnNewDocument((t) => localStorage.setItem("dreame_control.tilt.demo", t ? "1" : "0"), !!tilt);
    await page.goto(`http://localhost:${port}/index.html?static=1&lang=${lang}&${query}`, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 3000));
    await page.screenshot({ path: join(dir, `${name}.png`) });
    await page.close();
    if (errors.length) {
      failed = true;
      console.error(`${lang}/${name} : ${errors.join(" | ")}`);
    } else console.log(`${lang}/${name}`);
  }
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
