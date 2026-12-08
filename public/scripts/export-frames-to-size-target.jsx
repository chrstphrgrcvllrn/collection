// Export frames to a size target
// ------------------------------------------------------------------------------------------
// For PSDs that hold all banner frames on ONE canvas (side by side or stacked, with
// transparent gaps between them, usually at 2x). For every open PSD it:
//   1. finds each frame by the transparent gaps,
//   2. optionally hides text, logo and CTA layers (background only),
//   3. crops each frame, scales it (50% = 2x -> banner size),
//   4. exports Save for Web JPGs at the HIGHEST quality where the frames still fit the target.
// The PSD itself is never changed (layers that were hidden are shown again).
//
// Run it: File > Scripts > Browse... > pick this file. A dialog asks for the settings.
// See README.md for details and for running it from Terminal.
// ------------------------------------------------------------------------------------------

var CONFIG = {
  defaultTargetKB: 85,                            // used when no per-size rule matches
  sizeRules: "300x250=135, 300x600=135, 970x250=135, 120x600=135, 160x600=135, 300x50=85, 320x50=85, 320x100=85, 320x480=85", // banner size = target KB (frames 1..N added up)
  scalePercent: 50,                               // 50 = frames are 2x, export at 1x banner size
  mode: "total",                                  // "total" = frames added up fit the target, "each" = every frame fits
  hideRefs: true,                                 // hide text, logo and CTA layers (background only)
  hideKeywords: "logo, device_mark, shim, cta, button", // layers or groups with these words in the name are hidden, with everything inside a group (text layers are always hidden)
  nameTemplate: "{doc}-f{n}-{size}",              // {doc} = PSD name, {n} = frame number, {size} = banner size
  minQuality: 30,                                 // never go below this JPEG quality
  gapThreshold: 128                               // 0-255, how opaque a column/row must be to count as "frame"
};

app.preferences.rulerUnits = Units.PIXELS;

// ---------- helpers ----------
function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }
function splitList(s) { var p = String(s).split(","), o = []; for (var i = 0; i < p.length; i++) { var t = trim(p[i]).toLowerCase(); if (t) o.push(t); } return o; }
function kbText(b) { return (Math.round(b / 1024 * 10) / 10) + " KB"; }
function docBase(doc) { return String(doc.name).replace(/\.(psd|psb)$/i, ""); }

function parseRules(text) {
  var map = {}, parts = String(text).split(",");
  for (var i = 0; i < parts.length; i++) {
    var m = trim(parts[i]).toLowerCase().match(/^(\d+)\s*x\s*(\d+)\s*=\s*([\d.]+)/);
    if (m) map[m[1] + "x" + m[2]] = Number(m[3]);
  }
  return map;
}

function runs(v, minLen) {
  var r = [], s = -1;
  for (var i = 0; i < v.length; i++) {
    if (v[i] && s < 0) s = i;
    if (!v[i] && s >= 0) { if (i - s >= minLen) r.push([s, i]); s = -1; }
  }
  if (s >= 0 && v.length - s >= minLen) r.push([s, v.length]);
  return r;
}

// ---------- 1. find the frames ----------
// Builds a black/white copy of the canvas (white = something is there), squeezes it to one row and one
// column, saves those as tiny BMPs and reads the values back. Runs of "white" are the frames.
function readBmpLine(file, count, vertical) {
  file.encoding = "BINARY"; file.open("r"); var s = file.read(); file.close();
  var off = s.charCodeAt(10) + s.charCodeAt(11) * 256 + s.charCodeAt(12) * 65536;
  var vals = [], i;
  if (!vertical) { for (i = 0; i < count; i++) vals.push(s.charCodeAt(off + i * 3)); }
  else { for (i = 0; i < count; i++) vals.push(s.charCodeAt(off + i * 4)); vals.reverse(); } // BMP rows are stored bottom-up
  return vals;
}
function saveBmp(d, file) {
  var bo = new BMPSaveOptions(); bo.depth = BMPDepthType.TWENTYFOUR; bo.rleCompression = false;
  d.saveAs(file, bo, true);
}
function detectFrames(doc) {
  var W = Math.round(doc.width.as("px")), H = Math.round(doc.height.as("px"));
  var m = doc.duplicate("mask", true);
  app.activeDocument = m;
  m.activeLayer = m.layers[0];
  // select everything that is not transparent
  var d = new ActionDescriptor(), r = new ActionReference();
  r.putProperty(charIDToTypeID("Chnl"), charIDToTypeID("fsel")); d.putReference(charIDToTypeID("null"), r);
  var r2 = new ActionReference();
  r2.putEnumerated(charIDToTypeID("Chnl"), charIDToTypeID("Chnl"), charIDToTypeID("Trsp")); d.putReference(charIDToTypeID("T   "), r2);
  executeAction(charIDToTypeID("setd"), d, DialogModes.NO);
  var white = new SolidColor(); white.rgb.hexValue = "FFFFFF";
  var black = new SolidColor(); black.rgb.hexValue = "000000";
  m.artLayers.add();
  m.selection.fill(white); m.selection.invert(); m.selection.fill(black); m.selection.deselect();
  m.flatten();
  var fc = new File(Folder.temp + "/frames_cols.bmp"), fr = new File(Folder.temp + "/frames_rows.bmp");
  var pc = m.duplicate("c"); pc.resizeImage(UnitValue(W, "px"), UnitValue(1, "px"), null, ResampleMethod.BICUBIC); saveBmp(pc, fc); pc.close(SaveOptions.DONOTSAVECHANGES);
  var pr = m.duplicate("r"); pr.resizeImage(UnitValue(1, "px"), UnitValue(H, "px"), null, ResampleMethod.BICUBIC); saveBmp(pr, fr); pr.close(SaveOptions.DONOTSAVECHANGES);
  m.close(SaveOptions.DONOTSAVECHANGES);
  app.activeDocument = doc;
  var cv = readBmpLine(fc, W, false), rv = readBmpLine(fr, H, true), i;
  fc.remove(); fr.remove();
  var cb = [], rb = [];
  for (i = 0; i < cv.length; i++) cb.push(cv[i] >= CONFIG.gapThreshold);
  for (i = 0; i < rv.length; i++) rb.push(rv[i] >= CONFIG.gapThreshold);
  var cr = runs(cb, 10), rr = runs(rb, 10), rects = [];
  for (var y = 0; y < rr.length; y++) for (var x = 0; x < cr.length; x++)
    rects.push({ x: cr[x][0], y: rr[y][0], w: cr[x][1] - cr[x][0], h: rr[y][1] - rr[y][0] });
  return rects;
}

// ---------- 2. hide reference layers ----------
// A hide word matches only when it is not glued to other letters, so "cta" matches "CTA", "cta_button" and
// "Shadow (headline + CTA)" but not "Rectangle" (re-cta-ngle).
function hasWord(name, word) {
  var i = -1;
  while ((i = name.indexOf(word, i + 1)) >= 0) {
    if (!/[a-z]/.test(name.charAt(i - 1)) && !/[a-z]/.test(name.charAt(i + word.length))) return true;
  }
  return false;
}

// true if the layer or group covers (almost) a whole frame, i.e. it holds the background image
function coversFrame(l, rects) {
  var b;
  try { b = l.bounds; } catch (e) { return false; }
  var x1 = b[0].as("px"), y1 = b[1].as("px"), x2 = b[2].as("px"), y2 = b[3].as("px");
  for (var i = 0; i < rects.length; i++) {
    var r = rects[i];
    var w = Math.min(x2, r.x + r.w) - Math.max(x1, r.x), h = Math.min(y2, r.y + r.h) - Math.max(y1, r.y);
    if (w > 0 && h > 0 && w * h >= 0.9 * r.w * r.h) return true;
  }
  return false;
}

// Hides text layers and layers or groups named like a hide word. A group named like a hide word (e.g. "CTA")
// is hidden whole, with everything inside it, unless it covers a whole frame (the background image is
// inside): then it is treated as a container and only the layers inside it are checked.
function hideRefs(set, keywords, hidden, rects) {
  for (var i = 0; i < set.layers.length; i++) {
    var l = set.layers[i], isGroup = (l.typename == "LayerSet");
    var isRef = (l.kind == LayerKind.TEXT), n = l.name.toLowerCase();
    for (var k = 0; k < keywords.length && !isRef; k++) if (hasWord(n, keywords[k])) isRef = true;
    if (isRef && isGroup && coversFrame(l, rects)) isRef = false;
    if (isRef && l.visible) { l.visible = false; hidden.push(l); continue; }
    if (isGroup) hideRefs(l, keywords, hidden, rects); // any other group is left visible: the hero image can sit inside one
  }
}

// ---------- 3. export one PSD ----------
function exportDoc(doc, s) {
  app.activeDocument = doc;
  var rects = detectFrames(doc);
  var base = docBase(doc);
  if (!rects.length) return base + ": no frames found (is there anything transparent between them?)";
  var scale = s.scale / 100, i;
  var sizes = [];
  for (i = 0; i < rects.length; i++) sizes.push(Math.round(rects[i].w * scale) + "x" + Math.round(rects[i].h * scale));
  var rules = parseRules(s.rules);
  var targetKB = rules[sizes[0]] !== undefined ? rules[sizes[0]] : s.kb;
  var target = targetKB * 1024;

  var hidden = [], master;
  if (s.hide) hideRefs(doc, splitList(s.keywords), hidden, rects);
  try { master = doc.duplicate(base + "-master", true); }
  finally { app.activeDocument = doc; for (i = 0; i < hidden.length; i++) hidden[i].visible = true; }

  var flats = [];
  try {
    for (i = 0; i < rects.length; i++) {
      var r = rects[i];
      app.activeDocument = master;
      var f = master.duplicate("frame" + (i + 1), false);
      app.activeDocument = f;
      f.crop([UnitValue(r.x, "px"), UnitValue(r.y, "px"), UnitValue(r.x + r.w, "px"), UnitValue(r.y + r.h, "px")]);
      f.flatten();
      if (scale != 1) f.resizeImage(UnitValue(Math.round(r.w * scale), "px"), UnitValue(Math.round(r.h * scale), "px"), null, ResampleMethod.BICUBICSHARPER);
      flats.push(f);
    }
  } catch (e) {
    for (i = 0; i < flats.length; i++) flats[i].close(SaveOptions.DONOTSAVECHANGES);
    master.close(SaveOptions.DONOTSAVECHANGES); app.activeDocument = doc; throw e;
  }
  master.close(SaveOptions.DONOTSAVECHANGES);

  function fileFor(n) {
    var nm = s.nameTemplate.replace(/\{doc\}/g, base).replace(/\{n\}/g, String(n + 1)).replace(/\{size\}/g, sizes[n]);
    return new File(s.outDir + "/" + nm + ".jpg");
  }
  function exportAll(q) {
    var out = [];
    for (var j = 0; j < flats.length; j++) {
      app.activeDocument = flats[j];
      var o = new ExportOptionsSaveForWeb();
      o.format = SaveDocumentType.JPEG; o.quality = q; o.optimized = true; o.includeProfile = false;
      var file = fileFor(j);
      flats[j].exportDocument(file, ExportType.SAVEFORWEB, o);
      out.push(new File(file.fsName).length);
    }
    return out;
  }
  function fits(sz) {
    var j, t = 0;
    if (s.mode == "each") { for (j = 0; j < sz.length; j++) if (sz[j] > target) return false; return true; }
    for (j = 0; j < sz.length; j++) t += sz[j]; return t <= target;
  }

  // highest quality that fits (binary search between the minimum and 100)
  var best = -1, lo = CONFIG.minQuality, hi = 100;
  if (fits(exportAll(100))) best = 100;
  else while (lo <= hi) { var mid = Math.floor((lo + hi) / 2); if (fits(exportAll(mid))) { best = mid; lo = mid + 1; } else hi = mid - 1; }
  var q = best >= 0 ? best : CONFIG.minQuality;
  var finalSizes = exportAll(q), total = 0;
  for (i = 0; i < flats.length; i++) flats[i].close(SaveOptions.DONOTSAVECHANGES);
  app.activeDocument = doc;

  var parts = [];
  for (i = 0; i < finalSizes.length; i++) { parts.push("f" + (i + 1) + " " + kbText(finalSizes[i])); total += finalSizes[i]; }
  return base + " [" + sizes[0] + ", " + rects.length + " frames]: " + parts.join(", ") + " | total " + kbText(total) +
    " | target " + targetKB + " KB " + (s.mode == "each" ? "each" : "total") + " | quality " + q + " | " + (best >= 0 ? "FITS" : "OVER TARGET (quality " + CONFIG.minQuality + " is the minimum)");
}

// ---------- 4. settings dialog ----------
function buildDialog(d) {
  var w = new Window("dialog", "Export frames to a size target");
  w.orientation = "column"; w.alignChildren = "left";
  function row(label, val, width) {
    var g = w.add("group"); g.add("statictext", undefined, label).preferredSize.width = 230;
    var e = g.add("edittext", undefined, String(val)); e.preferredSize.width = width || 240; return e;
  }
  var out = row("Output folder", d.outDir, 320);
  var b = out.parent.add("button", undefined, "Browse...");
  b.onClick = function () { var f = Folder.selectDialog("Output folder"); if (f) out.text = f.fsName; };
  var kb = row("Default target (KB)", d.kb);
  var rules = row("Per-size targets (WxH=KB, ...)", d.rules, 320);
  var mg = w.add("group"); mg.add("statictext", undefined, "Target applies to").preferredSize.width = 230;
  var mode = mg.add("dropdownlist", undefined, ["All frames added up", "Each frame"]); mode.selection = (d.mode == "each") ? 1 : 0;
  var scale = row("Scale % (50 = 2x frames to banner size)", d.scale);
  var name = row("File name  ({doc} {n} {size})", d.nameTemplate, 320);
  var hide = w.add("checkbox", undefined, "Hide text, logo and CTA layers (background only)"); hide.value = d.hide;
  var kw = row("Also hide layers named like", d.keywords, 320);
  var all = w.add("checkbox", undefined, "Do every open document (otherwise only the active one)"); all.value = d.allOpen;
  var bg = w.add("group"); bg.alignment = "right";
  var ok = bg.add("button", undefined, "Export", { name: "ok" }); bg.add("button", undefined, "Cancel", { name: "cancel" });
  w.getValues = function () {
    return { outDir: out.text, kb: Number(kb.text) || d.kb, rules: rules.text, mode: mode.selection.index == 1 ? "each" : "total",
      scale: Number(scale.text) || 100, nameTemplate: name.text || d.nameTemplate, hide: hide.value, keywords: kw.text, allOpen: all.value };
  };
  return w;
}

// ---------- main ----------
function defaultOutDir() {
  try { return new Folder(app.activeDocument.path + "/frames").fsName; } catch (e) { return Folder.desktop.fsName + "/frames"; }
}
function main() {
  if (!app.documents.length) { alert("Open a PSD first."); return "no document"; }
  var a = (typeof arguments !== "undefined") ? arguments : [];
  var s = {
    outDir: defaultOutDir(), kb: CONFIG.defaultTargetKB, rules: CONFIG.sizeRules, mode: CONFIG.mode, scale: CONFIG.scalePercent,
    nameTemplate: CONFIG.nameTemplate, hide: CONFIG.hideRefs, keywords: CONFIG.hideKeywords, allOpen: false
  };
  var silent = false;
  if (a.length > 0 && String(a[0]) == "__buildonly") { var t = buildDialog(s); t.close(); return "dialog ok"; }
  if (a.length > 0) { // run without a dialog: [outDir, defaultKB, rules, mode, hide yes/no, scale%, nameTemplate, allOpen yes/no, keywords]
    silent = true;
    s.outDir = String(a[0]);
    if (a.length > 1 && String(a[1]) !== "") s.kb = Number(a[1]);
    if (a.length > 2) s.rules = String(a[2]);
    if (a.length > 3 && String(a[3]) !== "") s.mode = String(a[3]);
    if (a.length > 4 && String(a[4]) !== "") s.hide = String(a[4]).toLowerCase() == "yes";
    if (a.length > 5 && String(a[5]) !== "") s.scale = Number(a[5]);
    if (a.length > 6 && String(a[6]) !== "") s.nameTemplate = String(a[6]);
    if (a.length > 7) s.allOpen = String(a[7]).toLowerCase() == "yes";
    if (a.length > 8 && String(a[8]) !== "") s.keywords = String(a[8]);
  } else {
    var dlg = buildDialog(s);
    if (dlg.show() != 1) return "cancelled";
    s = dlg.getValues();
  }
  var folder = new Folder(s.outDir); if (!folder.exists) folder.create();
  var docs = [], i;
  if (s.allOpen) for (i = 0; i < app.documents.length; i++) docs.push(app.documents[i]); else docs.push(app.activeDocument);
  var lines = [];
  for (i = 0; i < docs.length; i++) {
    try { lines.push(exportDoc(docs[i], s)); }
    catch (e) { lines.push(docBase(docs[i]) + ": FAILED - " + e); app.activeDocument = docs[i]; }
  }
  var text = lines.join("\n");
  try { var lf = new File(folder.fsName + "/export-log.txt"); lf.open("w"); lf.write(text); lf.close(); } catch (e2) {}
  if (!silent) alert("Done. Files are in:\n" + folder.fsName + "\n\n" + text);
  return text;
}
main.apply(this, (typeof arguments !== "undefined") ? arguments : []);
