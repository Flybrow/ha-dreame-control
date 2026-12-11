// Captures du mode démo (logement fictif) : contrôle visuel de chaque onglet et
// images du README, en français (assets/) et en anglais (assets/en/).
//
//   npm run build && BROWSER="<chemin de Chrome ou Edge>" npm run shots
//   (SHOTS_DIR=<dossier> pour écrire ailleurs que dans assets/)
//
// Les erreurs JavaScript de la page sont affichées : une capture sans erreur et
// regardée à l'œil fait partie des vérifications avant chaque commit.

import { mkdir, rename, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { checkShown, rendered, startServer, watchErrors } from "./harness.mjs";

const DEMO = fileURLToPath(new URL(".", import.meta.url));
// SHOTS_DIR : écrire ailleurs (contrôle sans toucher aux images du README).
const ASSETS = process.env.SHOTS_DIR ? resolve(process.env.SHOTS_DIR) : resolve(DEMO, "../../assets");

// nom, paramètres de la démo, largeur, hauteur, vue 3D, éléments à toucher avant la capture
const SHOTS = [
  ["clean-dark", "dark=1&rooms=2,4", 1280, 760],
  ["editor-dark", "dark=1&tab=1&tool=1", 1280, 760],
  // Sections repliées à l'ouverture : celle de Home Assistant dépliée pour montrer la liste.
  ["planning-light", "dark=0&tab=2", 1280, 760, false, ["dc-schedules-section >>> button.fold"]],
  ["settings-dark", "dark=1&tab=3", 1280, 760],
  ["phone-light", "dark=0&narrow=1", 390, 844],
  ["3d-dark", "dark=1&rooms=2,4", 1280, 760, true],
  ["tile-light", "dark=0&tile=1", 420, 140],
];

const server = await startServer();
const port = server.port;

const browser = await puppeteer.launch({ executablePath: process.env.BROWSER, headless: true });
let failed = false;
for (const lang of ["fr", "en"]) {
  const dir = lang === "fr" ? ASSETS : join(ASSETS, lang);
  await mkdir(dir, { recursive: true });
  for (const [name, query, width, height, tilt, clicks = []] of SHOTS) {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor: 2 });
    const errors = watchErrors(page);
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
    for (const selector of clicks) {
      await page.click(`>>> ${selector}`);
      await new Promise((r) => setTimeout(r, 500));
    }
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
