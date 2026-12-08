// Photoshop helper for export-frames-export-as.mjs  (do not run this by hand)
// ------------------------------------------------------------------------------------------
// One command per call, because Photoshop's Export As only does ONE export per script run:
//   list                                  -> names of the open documents
//   active                                -> name of the active document
//   prepare  docName scale hide keywords  -> builds one flattened, scaled document per frame ("__ef1", "__ef2", ...)
//   export   frameDoc layerName quality destDir sRGB  -> starts one Export As (the file appears a moment later)
//   sfw      frameDoc fileName quality blur destDir sRGB  -> Save for Web with a blur (used by the script when Export As cannot reach the target)
//   cleanup  docName                      -> closes the "__ef" documents and re-activates the PSD
// Frame detection and layer hiding are the same code as export-frames-to-size-target.jsx.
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

// ---------- commands ----------
function findDoc(name) { for (var i = 0; i < app.documents.length; i++) if (app.documents[i].name == name) return app.documents[i]; return null; }
function closeFrameDocs() {
  for (var i = app.documents.length - 1; i >= 0; i--) if (String(app.documents[i].name).indexOf("__ef") == 0) app.documents[i].close(SaveOptions.DONOTSAVECHANGES);
}
function cmdPrepare(docName, scalePct, hide, keywords) {
  closeFrameDocs();
  var doc = findDoc(docName); if (!doc) throw new Error("No open document named " + docName);
  app.activeDocument = doc;
  var rects = detectFrames(doc), i;
  if (!rects.length) return "NOFRAMES";
  var scale = Number(scalePct) / 100, sizes = [], hidden = [], master;
  for (i = 0; i < rects.length; i++) sizes.push(Math.round(rects[i].w * scale) + "x" + Math.round(rects[i].h * scale));
  if (hide == "yes") hideRefs(doc, splitList(keywords), hidden, rects);
  try { master = doc.duplicate("__ef-master", true); }
  finally { app.activeDocument = doc; for (i = 0; i < hidden.length; i++) hidden[i].visible = true; }
  try {
    for (i = 0; i < rects.length; i++) {
      var r = rects[i];
      app.activeDocument = master;
      var f = master.duplicate("__ef" + (i + 1), false);
      app.activeDocument = f;
      f.crop([UnitValue(r.x, "px"), UnitValue(r.y, "px"), UnitValue(r.x + r.w, "px"), UnitValue(r.y + r.h, "px")]);
      f.flatten();
      if (scale != 1) f.resizeImage(UnitValue(Math.round(r.w * scale), "px"), UnitValue(Math.round(r.h * scale), "px"), null, ResampleMethod.BICUBICSHARPER);
    }
  } catch (e) { master.close(SaveOptions.DONOTSAVECHANGES); closeFrameDocs(); app.activeDocument = doc; throw e; }
  master.close(SaveOptions.DONOTSAVECHANGES);
  app.activeDocument = doc;
  var p = ""; try { p = doc.path.fsName; } catch (e2) {}
  return ["OK", p, sizes.join(",")].join("\t");
}
function cmdExport(frameDoc, layerName, quality, destDir, srgb) {
  var f = findDoc(frameDoc); if (!f) throw new Error("No frame document " + frameDoc);
  app.activeDocument = f;
  f.activeLayer.name = layerName; // Export As names the file after the layer
  var s2t = stringIDToTypeID, d = new ActionDescriptor();
  d.putString(s2t("fileType"), "jpg");
  d.putInteger(s2t("quality"), Number(quality));
  d.putBoolean(s2t("metadata"), false);
  d.putBoolean(s2t("sRGB"), srgb == "yes");
  d.putBoolean(s2t("promptForSaveLocation"), false);
  d.putString(s2t("destFolder"), String(destDir));
  executeAction(s2t("exportSelectionAsFileTypePressed"), d, DialogModes.NO);
  return "OK";
}
// Frame 1 only, when asked: Save for Web with a fixed quality and blur (smoothing) instead of Export As.
// Save for Web writes the file before it returns, so no waiting is needed.
function cmdSaveForWeb(frameDoc, fileName, quality, blur, destDir, srgb) {
  var f = findDoc(frameDoc); if (!f) throw new Error("No frame document " + frameDoc);
  app.activeDocument = f;
  var o = new ExportOptionsSaveForWeb();
  o.format = SaveDocumentType.JPEG; o.includeProfile = false; o.interlaced = false; o.optimized = true;
  o.quality = Number(quality); o.blur = Number(blur); o.transparency = false; o.matteColor = new RGBColor();
  o.convertToSRGB = (srgb == "yes");
  var out = new File(String(destDir) + "/" + fileName + ".jpg"); if (out.exists) out.remove();
  f.exportDocument(out, ExportType.SAVEFORWEB, o);
  return "OK";
}
function cmdList() { var o = []; for (var i = 0; i < app.documents.length; i++) if (String(app.documents[i].name).indexOf("__ef") != 0) o.push(app.documents[i].name); return o.join("\t"); }
function cmdCleanup(docName) { closeFrameDocs(); var d = findDoc(docName); if (d) app.activeDocument = d; return "OK"; }

function run(a) {
  var c = String(a[0]);
  if (c == "list") return cmdList();
  if (c == "active") return String(app.activeDocument.name);
  if (c == "prepare") return cmdPrepare(String(a[1]), a[2], String(a[3]), String(a[4]));
  if (c == "export") return cmdExport(String(a[1]), String(a[2]), a[3], a[4], String(a[5]));
  if (c == "sfw") return cmdSaveForWeb(String(a[1]), String(a[2]), a[3], a[4], a[5], String(a[6]));
  if (c == "cleanup") return cmdCleanup(String(a[1]));
  throw new Error("Unknown command " + c);
}
run(arguments);
