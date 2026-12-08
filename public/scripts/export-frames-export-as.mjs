#!/usr/bin/env node
// Export frames to a size target, using Photoshop's "Export As" (not Save for Web).
// ------------------------------------------------------------------------------------------
// Same job as export-frames-to-size-target.jsx: finds the frames on the open PSD, crops and
// scales them, and exports JPGs at the HIGHEST quality where the frames still fit the target.
//
// Why a Terminal script: Export As can only do ONE export per Photoshop script run, and it
// finishes after the script ends. So this program asks Photoshop for one export at a time,
// waits for the file, measures it, and decides the next quality.
//
// Run:  node export-frames-export-as.mjs            (uses the defaults below, active PSD)
//       node export-frames-export-as.mjs --kb 100 --rules "300x250=135" --out ~/Desktop/frames
// See README.md ("Export As version").
// ------------------------------------------------------------------------------------------

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const DEFAULTS = {
  kb: 85,                                                 // used when no per-size rule matches
  rules: "300x250=135, 300x600=135, 970x250=135, 120x600=135, 160x600=135, 300x50=85, 320x50=85, 320x100=85, 320x480=85",         // banner size = target KB
  scale: 100,                                             // 100 = keep the PSD pixels (50 = halve a 2x frame to banner size)
  mode: "total",                                          // "total" = frames added up fit, "each" = every frame fits
  hide: "yes",                                            // hide text, logo and CTA layers
  keywords: "logo, device_mark, shim, cta, button",
  name: "{doc}-f{n}-{size}",                              // {doc} PSD name, {n} frame number, {size} banner size
  minQuality: 1,                                          // lowest quality allowed (1 = smallest files; Export As treats 0 like 90, so never use 0)
  srgb: "yes",                                            // convert to sRGB when exporting
  smooth: "yes",                                          // "yes" = if even the lowest quality is over the target, add the lightest blur (smoothing) to ALL frames with Save for Web; "no" = never
  maxBlur: 2,                                             // the most blur smoothing may add (Save for Web allows 0 to 2)
  doc: "",                                                // document name to export (default: the active one)
  all: "no",                                              // "yes" = every open document, otherwise only the active one
  app: "Adobe Photoshop 2027",
  out: "",                                                // default: a "frames" folder next to the PSD
};

// ---------- arguments ----------
const opt = { ...DEFAULTS };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const m = argv[i].match(/^--([a-zA-Z0-9]+)$/);
  if (!m || !(m[1] in DEFAULTS)) { console.error(`Unknown option ${argv[i]}`); process.exit(2); }
  if (m[1] === "all" && (i + 1 >= argv.length || argv[i + 1].startsWith("--"))) { opt.all = "yes"; continue; }
  opt[m[1]] = argv[++i];
}
opt.maxBlur = Math.min(2, Math.max(0, Number(opt.maxBlur))); opt.kb = Number(opt.kb); opt.scale = Number(opt.scale); opt.minQuality = Math.max(1, Number(opt.minQuality));
if (opt.out) opt.out = resolve(opt.out.replace(/^~(?=$|\/)/, homedir()));

const HELPER = join(dirname(fileURLToPath(import.meta.url)), "export-as-helper.jsx");
if (!existsSync(HELPER)) { console.error(`Missing ${HELPER}`); process.exit(1); }

// ---------- talking to Photoshop ----------
const asString = (v) => `"${String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
function ps(...args) {
  const script = `tell application ${asString(opt.app)} to do javascript (read POSIX file ${asString(HELPER)}) with arguments {${args.map(asString).join(", ")}}`;
  try { return execFileSync("osascript", ["-e", script], { encoding: "utf8", timeout: 180000 }).replace(/\n$/, ""); }
  catch (e) { throw new Error(String(e.stderr || e.message).trim()); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Photoshop writes the file after the script call returns: wait until it exists and stops growing.
async function waitForFile(file, timeoutMs = 60000) {
  const t0 = Date.now(); let last = -1, same = 0;
  while (Date.now() - t0 < timeoutMs) {
    await sleep(120);
    const size = existsSync(file) ? statSync(file).size : -1;
    if (size > 0 && size === last) { if (++same >= 3) return size; } else same = 0;
    last = size;
  }
  throw new Error(`Timed out waiting for ${file}`);
}

// Export every frame at quality q into its own folder. Returns the byte sizes.
const log = (m) => console.log(m);
// Colours for the Terminal (off when the output is not a Terminal, or NO_COLOR is set; FORCE_COLOR=1 forces them on)
const useColor = process.env.FORCE_COLOR ? process.env.FORCE_COLOR !== "0" : process.stdout.isTTY && !process.env.NO_COLOR;
const green = (t) => (useColor ? `\x1b[32m${t}\x1b[0m` : t);                  // Export As
const fallbackTag = (t) => (useColor ? `\x1b[1;30;42m ${t} \x1b[0m` : `[${t}]`); // Save for Web fallback: bold black on green
const fallbackText = (t) => (useColor ? `\x1b[1;32m${t}\x1b[0m` : t);
const attempts = new Map(); // "e<quality>" (Export As) or "s<quality>_<blur>" (Save for Web) -> { dir, sizes }
const keyOf = (q, blur) => (blur === null ? `e${q}` : `s${q}_${blur}`);
async function exportAll(q, count, work, blur = null) {
  const key = keyOf(q, blur);
  if (attempts.has(key)) return attempts.get(key).sizes;
  const dir = join(work, key); mkdirSync(dir, { recursive: true });
  const sizes = [];
  for (let j = 0; j < count; j++) {
    if (!j) process.stdout.write(blur === null ? green(`  Export As      quality ${String(q).padStart(3)}: `) : fallbackText(`  Save for Web   quality ${String(q).padStart(3)}, blur ${blur}: `));
    if (blur === null) ps("export", `__ef${j + 1}`, `f${j + 1}`, q, dir, opt.srgb);
    else ps("sfw", `__ef${j + 1}`, `f${j + 1}`, q, blur, dir, opt.srgb); // Save for Web with smoothing
    sizes.push(await waitForFile(join(dir, `f${j + 1}.jpg`)));
    process.stdout.write(`${j ? " " : ""}f${j + 1} ${kbText(sizes[j])}`);
  }
  attempts.set(key, { dir, sizes });
  return sizes;
}

// ---------- helpers ----------
const kbText = (b) => `${Math.round((b / 1024) * 10) / 10} KB`;
const docBase = (n) => n.replace(/\.(psd|psb)$/i, "");
function parseRules(text) {
  const map = {};
  for (const part of String(text).split(",")) {
    const m = part.trim().toLowerCase().match(/^(\d+)\s*x\s*(\d+)\s*=\s*([\d.]+)/);
    if (m) map[`${m[1]}x${m[2]}`] = Number(m[3]);
  }
  return map;
}

// ---------- one PSD ----------
async function exportDoc(docName) {
  const base = docBase(docName);
  log(`\n${base}: preparing frames in Photoshop (finding frames, hiding layers, cropping)...`);
  let prep = ps("prepare", docName, opt.scale, opt.hide, opt.keywords);
  if (prep === "NOFRAMES") return `${base}: no frames found (is there anything transparent between them?)`;
  const [, psdDir, sizeList] = prep.split("\t");
  const sizes = sizeList.split(",");
  const count = sizes.length;
  log(`${base}: found ${count} frame${count === 1 ? "" : "s"} (${sizes[0]} each)`);
  const outDir = opt.out || (psdDir ? join(psdDir, "frames") : join(homedir(), "Desktop", "frames"));
  mkdirSync(outDir, { recursive: true });
  const work = join(outDir, `.export-as-work-${process.pid}`);
  mkdirSync(work, { recursive: true });
  attempts.clear();

  try {
    // The size rule is looked up by the banner size, so it still matches when the scale is not 50
    // (a 600x1200 export at 100% uses the "300x600" rule).
    const rules = parseRules(opt.rules);
    const [w0, h0] = sizes[0].split("x").map(Number);
    const bannerKey = `${Math.round((w0 * 50) / opt.scale)}x${Math.round((h0 * 50) / opt.scale)}`;
    const targetKB = rules[sizes[0]] !== undefined ? rules[sizes[0]] : rules[bannerKey] !== undefined ? rules[bannerKey] : opt.kb;
    const target = targetKB * 1024;
    const each = opt.mode === "each";
    const fits = (sz) => {
      const ok = each ? sz.every((b) => b <= target) : sz.reduce((a, b) => a + b, 0) <= target;
      if (loggedFor !== sz) { loggedFor = sz; log(`  = ${kbText(sz.reduce((a, b) => a + b, 0))} total  ${ok ? "fits" : "too big"}`); }
      return ok;
    };
    let loggedFor = null;
    log(`  target ${targetKB} KB ${each ? "per frame" : "for all frames added up"}`);
    log(green("  Using Export As: searching for the highest quality that fits..."));

    // 1. Does it fit at the LOWEST allowed quality? (pixel size is never changed)
    const sz = await exportAll(opt.minQuality, count, work);
    const fitsAtMin = fits(sz);

    // 2. Highest quality that fits (binary search between the minimum and 100).
    const wd = work;
    let best = fitsAtMin ? opt.minQuality : -1, lo = opt.minQuality + 1, hi = 100;
    if (fitsAtMin) {
      if (fits(await exportAll(100, count, wd))) best = 100;
      else while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (fits(await exportAll(mid, count, wd))) { best = mid; lo = mid + 1; } else hi = mid - 1;
      }
    }

    // 3. Still over the target at the lowest Export As quality: smooth ALL frames evenly (Save for Web, quality
    //    0 + the lightest blur that fits), then raise the quality with whatever size is left over.
    let blur = null, q = best >= 0 ? best : opt.minQuality;
    if (!fitsAtMin && opt.smooth === "yes" && opt.maxBlur > 0) {
      log(`  ${fallbackTag("FALLBACK")} ${fallbackText(`too big even at quality ${opt.minQuality}: switching to Save for Web and adding the lightest blur to all frames`)}`);
      const stepOf = (n) => Math.round(n * 0.05 * 100) / 100;
      let lo2 = 1, hi2 = Math.round(opt.maxBlur / 0.05), bestStep = -1;
      while (lo2 <= hi2) { // smallest blur, in steps of 0.05, that fits at quality 0
        const mid = Math.floor((lo2 + hi2) / 2);
        if (fits(await exportAll(0, count, wd, stepOf(mid)))) { bestStep = mid; hi2 = mid - 1; } else lo2 = mid + 1;
      }
      if (bestStep < 0) { blur = stepOf(Math.round(opt.maxBlur / 0.05)); q = 0; } // even the most blur is too big: keep the smallest files
      else {
        blur = stepOf(bestStep); q = 0;
        let lo3 = 1, hi3 = 100; // highest quality that still fits with that blur
        while (lo3 <= hi3) {
          const mid = Math.floor((lo3 + hi3) / 2);
          if (fits(await exportAll(mid, count, wd, blur))) { q = mid; lo3 = mid + 1; } else hi3 = mid - 1;
        }
        best = q;
      }
    }
    const finalSizes = await exportAll(q, count, wd, blur);
    const winner = attempts.get(keyOf(q, blur)).dir;

    log(`  -> using quality ${q}${blur !== null ? ` with blur ${blur}` : ""}; saving files...`);
    // move the winning files into place with their real names
    for (let j = 0; j < count; j++) {
      const name = opt.name.replace(/\{doc\}/g, base).replace(/\{n\}/g, String(j + 1)).replace(/\{size\}/g, sizes[j]);
      renameSync(join(winner, `f${j + 1}.jpg`), join(outDir, `${name}.jpg`));
    }
    const parts = finalSizes.map((b, j) => `f${j + 1} ${kbText(b)}`);
    const total = finalSizes.reduce((a, b) => a + b, 0);
    const how = blur !== null ? `Save for Web, quality ${q}, blur ${blur} on all frames` : "Export As";
    return `${base} [${sizes[0]}, ${count} frames]: ${parts.join(", ")} | total ${kbText(total)} | target ${targetKB} KB ${each ? "each" : "total"} | quality ${q} | ` +
      (best >= 0 ? "FITS" : `OVER TARGET (${blur !== null ? `even blur ${blur} is too big` : `even quality ${opt.minQuality} is too big`})`) + ` | ${how}`;
  } finally {
    rmSync(work, { recursive: true, force: true }); // only the temporary folder this run created
    ps("cleanup", docName);
    lastOut = outDir;
  }
}

// ---------- main ----------
let lastOut = "";
log("Connecting to Photoshop...");
const names = ps("list").split("\t").filter(Boolean);
if (!names.length) { console.error("Open a PSD in Photoshop first."); process.exit(1); }
let docs = names;
if (opt.doc) {
  if (!names.includes(opt.doc)) { console.error(`No open document named ${opt.doc}. Open: ${names.join(", ")}`); process.exit(1); }
  docs = [opt.doc];
} else if (opt.all !== "yes") docs = [ps("active")];
const lines = [];
for (const d of docs) {
  try { lines.push(await exportDoc(d)); }
  catch (e) { lines.push(`${docBase(d)}: FAILED - ${e.message}`); try { ps("cleanup", d); } catch {} }
}
const text = lines.join("\n");
const shown = text.split("\n").map((line) =>
  line.replace(/ \| (Save for Web, .*)$/, (_, t) => ` | ${fallbackTag("FALLBACK")} ${fallbackText(t)}`).replace(/ \| Export As$/, ` | ${green("Export As")}`)).join("\n");
console.log("\n=== RESULT ===\n" + shown);
if (lastOut) writeFileSync(join(lastOut, "export-log.txt"), text + "\n");
