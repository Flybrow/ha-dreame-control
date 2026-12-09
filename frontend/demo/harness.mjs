// Outils communs aux captures du mode démo (images du README : shots.mjs ; comparaison
// visuelle du CI : visual.mjs) : serveur local, attente du dessin, contrôles de la page.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { once } from "node:events";
import { fileURLToPath } from "node:url";

const DEMO = fileURLToPath(new URL(".", import.meta.url));
const BUNDLE_DIR = resolve(DEMO, "../../custom_components/dreame_control/control/www");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".json": "application/json", ".svg": "image/svg+xml" };

/** Dans la page : vrai quand la carte est peinte (canvas non vide), la tuile affichée, ou
 *  un onglet sans carte (Réglages, Entretien) affiché. */
export function rendered(tile) {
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
export function checkShown(tab, tile) {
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

/** Démo et bundle servis en local (écoute sur 127.0.0.1 seulement) ; renvoie le port. */
export async function startServer() {
  const server = createServer(async (req, res) => {
    let url;
    try {
      url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    // Images envoyées à HA (image de fond) : la démo sert toujours son plan fictif. Bundle de
    // l'intégration : servi comme par Home Assistant (vérification de mise à jour).
    const path = url.startsWith("/api/image/serve/")
      ? resolve(DEMO, "plan.svg")
      : url.startsWith("/dreame_control_static/")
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
  // Port connu une fois l'écoute prête.
  await once(server, "listening");
  return { port: server.address().port, close: () => server.close() };
}

/**
 * Erreurs de la page : exceptions, console.error, requêtes en échec, réponses HTTP en
 * erreur. Une capture avec une erreur est invalide.
 */
export function watchErrors(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // Les échecs de chargement y sont déjà traités, avec leur adresse, par les contrôles réseau.
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) errors.push(`console : ${m.text()}`);
  });
  page.on("requestfailed", (r) => {
    // Vérification de mise à jour : seul l'ETag est lu, le transfert est annulé exprès.
    if (r.failure()?.errorText === "net::ERR_ABORTED" && r.url().includes("/dreame_control_static/")) return;
    errors.push(`requête en échec : ${r.url()} (${r.failure()?.errorText})`);
  });
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("/favicon.ico") && errors.push(`HTTP ${r.status()} : ${r.url()}`));
  return errors;
}

