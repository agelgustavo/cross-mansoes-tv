#!/usr/bin/env node
/* Publica um treino em texto na TV. Uso em .claude/skills/publicar-treino/SKILL.md.
     previa    monta as telas como na TV, confere e devolve um código; não altera nada
     publicar  só aceita o código da prévia: vai para a TV exatamente o que foi conferido
     conferir  espera o site entregar a versão gravada (até 6 minutos)
     desfazer  volta ao que estava no dia antes da última publicação feita por aqui */
import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { MODES, approve, keyOf, newDraft, upgradeDraft } from "../../homolog/model.js";
await import("../../tela/leitor.js");

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const REMOTE = process.env.MANSOES_REMOTE || "origin";
const SITE = "https://agelgustavo.github.io/cross-mansoes-tv/";
const { parse } = globalThis.LeitorTreino;

function git(args, { env, input } = {}) {
  return execFileSync("git", args, {
    cwd: ROOT, input, encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...env }, stdio: ["pipe", "pipe", "pipe"],
  });
}

/* ---------- conteúdo publicado (branch, sem trocar os arquivos da pasta) ---------- */
export function readBranch(branch) {
  git(["fetch", "--quiet", "--depth=1", REMOTE, `refs/heads/${branch}`]);
  const commit = git(["rev-parse", "FETCH_HEAD"]).trim();
  const json = (path) =>
    git(["ls-tree", commit, "--", path]).trim()
      ? JSON.parse(git(["show", `${commit}:${path}`]))
      : null;
  return { commit, json };
}
function commitFiles(branch, parent, files, message) {
  const dir = mkdtempSync(join(tmpdir(), "treino-"));
  try {
    const env = { GIT_INDEX_FILE: join(dir, "index") };
    git(["read-tree", parent], { env });
    for (const [path, data] of Object.entries(files)) {
      const blob = git(["hash-object", "-w", "--stdin"], { input: JSON.stringify(data, null, 2) + "\n" }).trim();
      git(["update-index", "--add", "--cacheinfo", `100644,${blob},${path}`], { env });
    }
    const tree = git(["write-tree"], { env }).trim();
    const commit = git(["commit-tree", tree, "-p", parent], {
      input: `${message}\n\nCo-Authored-By: Claude <noreply@anthropic.com>\n`,
    }).trim();
    // Sem --force: se alguém publicou no meio do caminho, o GitHub recusa.
    git(["push", "--quiet", REMOTE, `${commit}:refs/heads/${branch}`]);
    return commit;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
function update(branch, message, change) {
  for (let attempt = 1; ; attempt++) {
    const { commit, json } = readBranch(branch);
    const files = change(json);
    try {
      return commitFiles(branch, commit, files, message);
    } catch (e) {
      const text = String(e.stderr || "");
      if (attempt === 4 || !/rejected|fetch first|non-fast-forward|cannot lock ref/i.test(text)) throw e;
    }
  }
}
const draftPath = (w) => `drafts/${w.date}-${w.mode}.json`;

/* ---------- treino ---------- */
export function readWorkout({ date, mode, title, text }) {
  text = String(text).replace(/\r/g, "").trim();
  if (!text) throw Error("O texto do treino está vazio.");
  if (text.length > 20000) throw Error("O texto do treino é longo demais.");
  const parsed = parse(text);
  const wod = parsed.sections.find((s) => s.kind === "wod");
  mode ||= parsed.mode;
  keyOf(date, mode);
  if (mode === "crossfit" && parsed.mode === "hybrid")
    throw Error("O texto é de Hybrid Run ou Hyrox, mas a modalidade pedida é CrossFit.");
  return { date, mode, title: (title || wod?.title || wod?.formats[0] || MODES[mode]).slice(0, 120), text };
}
export function codeOf(w, current) {
  return createHash("sha256")
    .update(JSON.stringify([w.date, w.mode, w.title, w.text, current?.revision ?? null]))
    .digest("hex").slice(0, 10);
}

/* ---------- telas ---------- */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
function serve() {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    const file = resolve(ROOT, "." + (path.endsWith(sep) ? path + "index.html" : path));
    try {
      if (!file.startsWith(ROOT)) throw Error("fora da pasta");
      const body = readFileSync(file);
      res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream" }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}
function chromium() {
  const require = createRequire(import.meta.url);
  for (const name of ["playwright", "@playwright/test"])
    try { return require(name).chromium; } catch {}
  throw Error("Playwright não encontrado. Rode npm install.");
}
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const words = (s) =>
  (plain(s).replace(/(^|\s)-+|-+(?=\s|$)/g, " ").match(/[\p{L}\p{N}+/'&-]+/gu) || []).filter((w) => /[\p{L}\p{N}]/u.test(w));

// Abre o site de verdade com só este treino no catálogo e fotografa cada tela.
export async function render(w, out) {
  const server = await serve();
  const browser = await chromium().launch();
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.setDefaultTimeout(20000);
    await page.clock.setFixedTime(new Date(w.date + "T09:00:00-03:00"));
    const catalog = { version: 1, workouts: { [keyOf(w.date, w.mode)]: { date: w.date, mode: w.mode, title: w.title, format: "text", text: w.text, pages: [] } } };
    await page.route((url) => url.origin !== origin, (route) =>
      route.request().url().includes("/catalog.json") ? route.fulfill({ json: catalog }) : route.abort());
    await page.route("**/data/**", (route) =>
      route.request().url().includes("index.json") ? route.fulfill({ json: { days: {} } }) : route.fulfill({ status: 404 }));
    await page.goto(origin + "/");
    await page.locator(`.day[data-date="${w.date}"]`).click();
    const count = page.locator(".slide-count");
    await page.waitForFunction(() => /\/ [1-9]/.test(document.querySelector(".slide-count")?.textContent || ""));
    const total = Number((await count.textContent()).split("/")[1]);
    const shots = [], labels = [];
    let shown = "";
    for (let i = 1; i <= total; i++) {
      await page.waitForFunction((n) => document.querySelector(".slide-count").textContent.startsWith(n + " /"), i);
      const label = await page.locator(".poster-label").textContent();
      labels.push(label);
      shown += ` ${label} ${await page.locator(".tela .area").innerText()}`;
      shots.push(await page.screenshot());
      if (i < total) await page.keyboard.press("ArrowRight");
    }
    const tight = await page.evaluate((text) => {
      const area = document.querySelector(".tela .area");
      return window.MansoesTela.paginate(area, window.MansoesTela.parse(text)).filter((p) => p.tight).map((p) => p.label);
    }, w.text);
    const seen = new Set(words(shown));
    // Cabeçalho de modalidade e numeração "1. Run" não aparecem dentro da tela.
    const skip = new Set(["is", "skill", "strength", "treino", "workout", "crossfit", "hybrid", "hyrox", "run"]);
    const missing = [...new Set(words(w.text.replace(/^\s*\d+[.)] (?=\D)/gm, "")))].filter((x) => !seen.has(x) && !skip.has(x));
    mkdirSync(out, { recursive: true });
    shots.forEach((png, i) => writeFileSync(join(out, `tela-${i + 1}.png`), png));
    const sheet = await browser.newPage({ viewport: { width: 1920, height: 600 } });
    await sheet.setContent(
      `<style>body{margin:0;background:#444;display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px}img{width:100%;display:block}</style>` +
      shots.map((png) => `<img src="data:image/png;base64,${png.toString("base64")}">`).join(""));
    await sheet.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
    await sheet.screenshot({ path: join(out, "previa.png"), fullPage: true });
    return { labels, tight, missing };
  } finally {
    await browser.close();
    server.close();
  }
}

/* ---------- comandos ---------- */
export function publish(w, code, branch, actor) {
  const revision = randomUUID();
  const day = w.date.split("-").reverse().slice(0, 2).join("/");
  const commit = update(branch, `Publica ${MODES[w.mode]} de ${day}: ${w.title}`, (json) => {
    const catalog = json("catalog.json") || { workouts: {} };
    const current = catalog.workouts?.[keyOf(w.date, w.mode)] || null;
    if (codeOf(w, current) !== code)
      throw Error("O texto ou o treino publicado nesse dia mudou depois da prévia. Gere outra prévia.");
    const draft = {
      ...upgradeDraft(json(draftPath(w)) || newDraft(w.date, w.mode)),
      title: w.title, format: "text", script: w.text, publishedRevision: current?.revision ?? null,
    };
    const next = approve(catalog, draft, revision, actor);
    return {
      "catalog.json": next,
      // O rascunho acompanha, para o editor abrir a mesma versão.
      [draftPath(w)]: { ...draft, revision: (draft.revision || 0) + 1, publishedRevision: revision, agent: { revision, replaced: current } },
    };
  });
  return { commit, revision };
}
export function undo(date, mode, branch) {
  let restored;
  const key = keyOf(date, mode), path = draftPath({ date, mode });
  const commit = update(branch, `Desfaz publicação de ${key}`, (json) => {
    const catalog = json("catalog.json"), draft = json(path);
    const current = catalog?.workouts?.[key];
    if (!current || draft?.agent?.revision !== current.revision)
      throw Error("A última versão desse dia não foi publicada por aqui; nada foi alterado.");
    const { replaced } = draft.agent;
    const workouts = { ...catalog.workouts };
    if (replaced) workouts[key] = replaced;
    else delete workouts[key];
    restored = replaced;
    const { agent, ...rest } = draft;
    const back = replaced
      ? { title: replaced.title, format: replaced.format === "text" ? "text" : "images", script: replaced.text || "", pages: replaced.pages.map((p) => ({ ...p, status: "ready" })) }
      : {};
    return { "catalog.json": { ...catalog, workouts }, [path]: { ...rest, ...back, publishedRevision: replaced?.revision ?? null } };
  });
  return { commit, restored };
}
// O GitHub guarda cópias do catálogo por até 5 minutos, uma para cada tipo de
// navegador. Só abrir o site como a TV abre mostra o que a TV vai receber.
async function live(branch, date, mode, revision) {
  const site = SITE + (branch.endsWith("homolog") ? "homolog/" : "");
  const browser = await chromium().launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    for (const end = Date.now() + 6 * 60 * 1000; Date.now() < end; ) {
      try {
        const answer = page.waitForResponse((r) => r.url().includes("/catalog.json"), { timeout: 20000 });
        answer.catch(() => {});
        await page.goto(site);
        const catalog = await (await answer).json();
        if ((catalog.workouts[keyOf(date, mode)]?.revision ?? null) === revision) return true;
      } catch {}
      await new Promise((ok) => setTimeout(ok, 15000));
    }
    return false;
  } finally {
    await browser.close();
  }
}
async function main([command, ...rest]) {
  const o = {};
  for (const arg of rest) {
    const m = arg.match(/^--(data|modalidade|titulo|arquivo|saida|codigo|ambiente|por)=(.+)$/s);
    if (!m) throw Error(`Opção não reconhecida: ${arg}`);
    o[m[1]] = m[2];
  }
  const env = o.ambiente || "production";
  if (!["production", "homolog"].includes(env)) throw Error("Ambiente: production ou homolog.");
  const branch = `workout-content-${env}`;
  if (command === "conferir") {
    const saved = readBranch(branch).json("catalog.json")?.workouts?.[keyOf(o.data, o.modalidade)];
    return { gravado: saved?.title ?? null, confirmadoNoSite: await live(branch, o.data, o.modalidade, saved?.revision ?? null) };
  }
  if (command === "desfazer") {
    const { restored } = undo(o.data, o.modalidade, branch);
    return { desfeito: true, voltou: restored?.title ?? "dia sem treino nessa modalidade", proximo: "conferir" };
  }
  if (!["previa", "publicar"].includes(command) || !o.arquivo || !o.data)
    throw Error("Uso: treino.mjs previa|publicar --data=AAAA-MM-DD --arquivo=treino.txt [--titulo=] [--modalidade=crossfit|hybrid] [--saida=pasta] [--codigo=]");
  const w = readWorkout({ date: o.data, mode: o.modalidade, title: o.titulo, text: readFileSync(o.arquivo, "utf8") });
  if (command === "previa") {
    const current = readBranch(branch).json("catalog.json")?.workouts?.[keyOf(w.date, w.mode)] || null;
    const { labels, tight, missing } = await render(w, resolve(o.saida || "output/previa"));
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
    return {
      dia: new Date(w.date + "T12:00:00Z").toLocaleDateString("pt-BR", { timeZone: "UTC", weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" }),
      modalidade: MODES[w.mode], titulo: w.title, telas: labels,
      substitui: current?.title ?? null, dataPassada: w.date < today,
      semWOD: !parse(w.text).sections.some((s) => s.kind === "wod"),
      linhasLongas: tight, palavrasForaDaTela: missing,
      imagem: join(resolve(o.saida || "output/previa"), "previa.png"),
      // Linha que não cabe na TV: sem código, não dá para publicar.
      codigo: tight.length ? null : codeOf(w, current),
    };
  }
  if (!o.codigo) throw Error("Falta o código da prévia aprovada.");
  const { commit } = publish(w, o.codigo, branch, o.por || "agelgustavo");
  return { publicado: true, titulo: w.title, commit, proximo: "conferir" };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).then(
    (r) => console.log(JSON.stringify(r, null, 2)),
    (e) => { console.error(String(e.stderr || e.message).trim()); process.exitCode = 1; },
  );
