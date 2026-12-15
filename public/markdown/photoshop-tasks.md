# Photoshop tasks — start here

This folder holds PSD files. Photoshop is open on this Mac and is controlled with AppleScript (`osascript`) running Photoshop scripts (`.jsx`).

## 1. Always start with the task menu
At the start of every session (or when the user says "menu", "start" or "what can you do"), ask the user with the AskUserQuestion tool:

**Which tasks and which PSDs? (multiple select)** — ask these questions in ONE AskUserQuestion call. The user can pick any number of tasks from either question, or none from one of them.

> **IMPORTANT: checkboxes, not radio buttons.** Every one of these questions MUST have `"multiSelect": true`. Without it, the user only gets radio buttons and can pick just one. Never leave it out, never set it to false. Use exactly this call (drop the PSD question when the folder has one PSD):

```json
{
  "questions": [
    {
      "question": "Change the image — which tasks? (pick any)",
      "header": "Image",
      "multiSelect": true,
      "options": [
        { "label": "Replace with high-res image" },
        { "label": "Extend image" },
        { "label": "Generative Fill" },
        { "label": "No image changes" }
      ]
    },
    {
      "question": "Layout and effects — which tasks? (pick any)",
      "header": "Layout",
      "multiSelect": true,
      "options": [
        { "label": "Move image to a guide" },
        { "label": "Move to a guide + extend if needed" },
        { "label": "Add shadow or overlay" },
        { "label": "No layout or effects changes" }
      ]
    },
    {
      "question": "Which job? (pick any)",
      "header": "Job",
      "multiSelect": true,
      "options": [
        { "label": "Standard tasks (the two questions above)" },
        { "label": "Combine PSDs of different sizes" }
      ]
    },
    {
      "question": "Which PSDs do you want to work on? (pick any)",
      "header": "PSDs",
      "multiSelect": true,
      "options": [
        { "label": "All PSDs" },
        { "label": "<psd 1>" },
        { "label": "<psd 2>" }
      ]
    }
  ]
}
```

The same rule applies to every other "pick any" question in this file (what to export, which files to compress, which PSDs): always `"multiSelect": true`.
1. **"Change the image — which tasks?"**
   - Replace with high-res image
   - Extend image
   - Generative Fill
2. **"Layout and effects — which tasks?"**
   - Move image to a guide
   - Move image to a guide + extend if needed
   - Add shadow or overlay

3. **"Which PSDs do you want to work on?"** (multiple select; see Step 0, point 1. Leave this question out when the folder has only one PSD.)

(AskUserQuestion shows at most 4 choices per question, so the tasks are split into these two questions. The user can also type tasks directly, like "replace the image and move it to the guide", and skip the menu. If a task is not in this file, do it carefully and offer to add it as a new task here.)

**Job question:** if only "Combine PSDs of different sizes" is picked, ignore the image and layout questions and run **Job: Combine PSDs of different sizes** (further down). If both are picked, ask which one to do first.

**Rules for the picked tasks:**
- If nothing at all is ticked in one of the two task questions, ask that question again (the user can tick its "no changes" option).
- If both "Move image to a guide" and "Move image to a guide + extend if needed" are picked, do only the "+ extend if needed" one.
- **"No image changes"** / **"No layout or effects changes"**: means nothing to do from that question. If it's ticked together with a real task in the same question, ignore it and do the task.
- **Both "no changes" options ticked = just export.** Skip Step 1 and Step 2 (nothing changed, so there's nothing to compare) and go from Step 0 straight to Step 3 (for example, all frames to a size target).
- Always run them in this order, whatever order they were picked in: **Replace → Extend → Generative Fill → Move (or Move + extend) → Shadow or overlay.** Tell the user the order in one line before starting, for example "I'll do: 1) Replace, 2) Move + extend, 3) Shadow."

### Progress page (keep it updated during every job)
The progress page at https://chrstphrgrcvllrn.github.io/collection/progress/ shows the user which step the job is on, the percentage, what's done or not finished, and a second tab with the pictures (before, comparison, exports). It reads `progress-data.js` and refreshes itself every 5 seconds.

- At Step 0, write `progress-data.js` and run `open https://chrstphrgrcvllrn.github.io/collection/progress/`. Always use this web address, never a local `progress.html` file.
- **Update `progress-data.js` every time a step starts, finishes, is skipped or fails, and every time a picture is saved.** Rewrite the whole file with the Write tool. Use paths relative to this folder.
- `updated` is the current time (`date "+%Y-%m-%d %H:%M:%S"`). Set `finished: true` after Step 5.
- Step status is one of: `pending`, `current`, `done`, `skipped`, `failed`. Only one step is `current`. Put the reason in `note` for skipped or failed steps.
- Add a short `log` line for each thing done (newest last). `level` is `info`, `warn` or `error`.
- **More than one PSD:** set `psd` to "3 PSDs", and fill `psds` with one entry per PSD: `name`, `status` (`pending`, `current`, `done`, `skipped`, `failed`) and a short `note`. `steps` always shows the steps for the batch as a whole (Step 1 note: "PSD 2 of 3 · Task 1 of 2: Replace"). Start each image `group` with the PSD name, for example "car-728x90 — Final output". The page works out the percentage from `psds` and `steps` together.
- `images` groups, in this order: "Final output" (background-only exports and the comparison), "Before & after", "Check only" (with guides or everything visible). Put the car clearance result in the log. After Step 5, fill in `px`, `size` (KB, 1024), `status` (OK, Warning, Failed) and `note` from the report.

```javascript
window.PROGRESS = {
  psd: "car-banner.psd",
  task: "Replace → Move + extend → Shadow",
  prefix: "car-banner-20261207-1615",
  updated: "2026-12-07 16:20:05",
  finished: false,
  psds: [ // only with more than one PSD; leave out for one PSD
    { name: "car-300x250.psd", status: "done" },
    { name: "car-728x90.psd", status: "current", note: "Task 1 of 3" },
    { name: "car-1080x1080.psd", status: "pending" }
  ],
  steps: [
    { id: 0, name: "Prepare", status: "done" },
    { id: 1, name: "Tasks", status: "current", note: "Task 1 of 3: Replace with high-res image" },
    { id: 2, name: "Comparison", status: "pending" },
    { id: 3, name: "Export", status: "pending" },
    { id: 4, name: "Compress", status: "pending" },
    { id: 5, name: "Check and report", status: "pending" }
  ],
  log: [
    { time: "16:15", text: "Saved before picture", level: "info" },
    { time: "16:18", text: "New image is 120px too narrow — asked about Generative Fill", level: "warn" }
  ],
  images: [
    { group: "Before & after", label: "Before", path: "comparisons/car-banner-20261207-1615-before.png" }
  ]
};
```

### What the final output is
The **final deliverables** are only two things:
1. **The background image** — the PSD with the guides, logo, CTA, headline and legal all hidden. Only the background (with the car) is exported.
2. **The comparison image.**

The logo, CTA, headline, legal and guides are **reference only**. They stay in the PSD so we can sense-check that the car is not bumping into them, but they are never part of the final export.

Every job runs in steps, in this order:

**Step 0 — Prepare**
1. **Which PSDs? (multiple select).** List the PSDs in this folder: `ls -1 *.psd *.psb 2>/dev/null`.
   - Only one PSD → use it, no question.
   - Ask in the **same AskUserQuestion call as the task menu** (section 1), as a third question, `multiSelect: true`: **"Which PSDs do you want to work on?"**
     - 2–3 PSDs → one option per PSD, plus **All PSDs**.
     - 4 or more → first write the numbered list in the chat, then give the options **All PSDs ([N])**, **Only the ones open in Photoshop**, and **Let me type them** (the user types names or numbers, like "1, 3, 5" or "1-4").
   - Repeat the chosen list back in one line before starting, for example "Working on 3 PSDs: car-300x250, car-728x90, car-1080x1080."
2. Run `mkdir -p comparisons`. With more than one PSD, the job has one **batch prefix** `batch-<YYYYMMDD-HHMM>` for the combined files (report, log), and each PSD keeps its own `<psd name>-<YYYYMMDD-HHMM>` prefix for its pictures and exports.
3. **Find the reference layers in every chosen PSD.** Open each PSD and list its layers with `scripts/layers.jsx`. Pick the layers (or groups) whose names look like logo, CTA, button, headline, title, legal, disclaimer, copy or text, plus any text layers. Also find the car layer (name like car, vehicle, product, hero). Ask the user **once for all PSDs**, with one short table (PSD | reference layers | car layer): **"These are the layers I'll hide for the final background, and the car layer in each PSD. Is that right?"** If PSDs share the same layer names, say so in one line instead of a table. Remember the answers for the whole job.
4. Save a "before" picture of each PSD *before changing anything*, without guides:
   `scripts/snapshot.jsx` with `{"<full path>/comparisons/<psd name>-<YYYYMMDD-HHMM>-before.png", "no"}`.
   Do this silently, once per PSD per job.

### Working on more than one PSD
- **Ask once, apply to all.** Ask the task questions (Step 1), the comparison choice (Step 2), the export choice (Step 3) and the size limit (Step 4) **once**, and use the same answers for every PSD. Add one more option where it makes sense: **"Different for each PSD"**, and only then ask per PSD.
- **Answers that must be per PSD** (like which high-res file to use for Replace, or a guide that only exists in some PSDs): try to match them automatically (for example a high-res file with the same size name, `car-728x90-hires.jpg` for `car-728x90.psd`). Show the matches in one table and ask the user to confirm once. Ask only about the ones that could not be matched.
- **One PSD at a time.** For each PSD: make it the active document → Step 1 tasks → the "after" pictures for Step 2. Then go to the next PSD. Questions that come up mid-task (like "extend with Generative Fill?") are still asked for that PSD, with the PSD name in the question. Offer **"Yes, and do the same for the rest"** so the user isn't asked again.
- After all PSDs are done, do Step 2 (comparisons), Step 3 (export), Step 4 (compress) and Step 5 (report) for all of them together.
- **If a PSD fails** (won't open, layer missing, script error), ask: **skip this PSD and continue**, **try again**, or **stop here**. Skipped PSDs are listed in the report with the reason.
- Leave each PSD open and do not save the PSD itself while working. At the end, ask once: **"Save the changes to the PSDs?"** — **Save all**, **Don't save**, or **Let me choose**.

**Step 1 — The tasks**
1. **Ask all the questions first**, for every picked task, before changing anything. Put up to 4 questions in each AskUserQuestion call (use more calls if needed). Skip questions whose answer comes from an earlier task (for example, after Replace, the image layer for Move is the new "(high res)" layer). Questions that only come up during a task (like "extend with Generative Fill?" when a gap appears) are still asked at that moment.
2. Run the tasks one by one, in the order above. After each, report the result in one sentence, and update the progress page: Step 1's note is "Task 2 of 3: Move + extend", and add a log line.
3. If a task fails, stop and ask: **skip it and continue**, **try again**, or **stop here**. Note a skipped task on the progress page and in the report.
4. Steps 2–5 (comparison, export, compress, report) run **once**, after all tasks are done (for all PSDs). The "before" picture is from before the first task.
5. **Sense check: is the car bumping into the reference layers?** Do this after every task that moves or resizes the image, and once more after the last task. Run `scripts/overlap-check.jsx` with `{"<car layer>", "<ref layer 1>|<ref layer 2>|..."}`. It returns, for each reference layer, whether the car overlaps it and by how many pixels.
   - If nothing overlaps, say "Car is clear of logo, CTA, headline and legal" and continue.
   - If something overlaps, tell the user which one and how much (for example "Car overlaps the CTA by 40px on the right"), and ask: **move the car**, **keep it as it is**, or **stop here**. Log it on the progress page as a warning.

**Step 2 — Comparison image**
1. Save two "after" pictures of the latest PSD (after any smart object is saved and closed):
   - `scripts/snapshot.jsx` with `{".../<prefix>-after.png", "no"}` (latest, no guides)
   - `scripts/snapshot.jsx` with `{".../<prefix>-after-guides.png", "yes"}` (latest, with the guides drawn as cyan lines). Skip this one if the PSD has no guides.
2. Ask which comparison to make:
   - **All three** (default): Before | After | After with guides
   - **Before and after**
   - **After without guides and after with guides**
3. Run `scripts/compare.jsx` with the output path, then each label and picture, for example:
   `{".../<prefix>-comparison.png", "Before", ".../<prefix>-before.png", "After", ".../<prefix>-after.png", "After + guides", ".../<prefix>-after-guides.png"}`
4. Open it for the user: `open "comparisons/<prefix>-comparison.png"`. Tell them where it is saved.
5. The comparison is saved as a new file each time (with the date and time in the name), so the user can look back at the progress.

**Step 3 — Export**
1. List the layer names so the user can pick one if needed. Then ask (one AskUserQuestion call):
   - **"What do you want to export?"** (multiSelect):
     - **Background only** (default, the final output: hides guides, logo, CTA, headline and legal)
     - **The comparison image** (default, the final output)
     - **All frames — 1x JPG to a size target** (see "Frames export" below; it does its own compression, so skip the other questions for it)
     - Other: whole image, one layer, or a copy of the PSD (then ask which)
   - **"What kind of export?"**:
     - **Save for Web – JPEG, 2x, quality 60** (default)
     - **Save for Web – PNG-24** (1x, keeps transparency)
     - **Standard PNG** (1x, full quality)
     - **Custom** → the user types what they want, for example "jpg 1x quality 80", "png 2x", "jpg width 1200 quality 70", "standard jpg quality 100". Read it and fill in the arguments below. If something is missing, use: 1x, quality 60 for JPEG. If it's unclear, repeat back what you understood and ask before exporting.
   - If they want to skip exporting, go to Step 4.
   - "2x" means 200% of the PSD's pixel size (like Photoshop's Export As 2x). If the PSD is small and 2x would make it blurry, mention it once.
2. Run `mkdir -p exports`. Save files as `exports/<prefix>-<what>.<ext>` (for example `exports/car-banner-20261207-1615-whole.jpg`). Add `@2x` before the extension for 2x exports.
3. `scripts/export.jsx` arguments: `{outPath, what, type, quality, scale, width}`
   - **what**: `background:<ref layer 1>|<ref layer 2>|...` (hides those layers, exports, then shows them again; guides are never in exports), `image` (whole image), `layer:<layer name>`, or `psd`
   - **type**: `webjpg` (Save for Web JPEG), `webpng` (Save for Web PNG-24), `jpg` (standard JPEG), `png` (standard PNG), `psd`
   - **quality**: 0–100 (JPEG only; default 60)
   - **scale**: 1, 2, 0.5 … (default 1)
   - **width**: px, or "" to use scale instead (if given, width wins)

   Examples:
   - **Background only, default preset** → `{".../exports/<prefix>-background@2x.jpg", "background:Logo|CTA|Headline|Legal", "webjpg", 60, 2, ""}`
   - Whole image, default preset → `{".../exports/<prefix>-whole@2x.jpg", "image", "webjpg", 60, 2, ""}`
   - One layer, PNG-24 → `{".../exports/<prefix>-<layer name>.png", "layer:<layer name>", "webpng", "", 1, ""}` (trimmed to the layer's own edges)
   - The PSD file → `{".../exports/<prefix>.psd", "psd", "psd", "", 1, ""}` (export type does not apply)
   - The comparison image → `cp "comparisons/<prefix>-comparison.png" exports/` (or run export on it if the user wants JPEG)
4. **Always include a version with guides, for checking only** (do this automatically, no need to ask). Name it so it's clearly not a final file (`-after-guides`):
   - If the PSD has no guides, skip this and mention it in the summary.
   - If `comparisons/<prefix>-after-guides.png` already exists from Step 2 (and nothing changed in the PSD since), do not export it again. Just copy it: `cp "comparisons/<prefix>-after-guides.png" exports/`
   - If it does not exist yet (for example the comparison step was skipped, or the PSD changed after it), make it now: `scripts/snapshot.jsx` with `{".../exports/<prefix>-after-guides.png", "yes"}`
5. Show the user the list of exported files and open the exports folder: `open exports`.

### Frames export — all frames, 1x JPG, meet the size target
Exports Frame 1 to Frame 4 (or however many frames the PSD has) from each PSD as **1x JPG**, and makes them meet a file size target. Compression happens here, so Step 4 skips these files.

**a. Find the frames in each PSD.** Run `scripts/frames.jsx`. It finds frames in this order:
   1. **Layer comps** named like "Frame 1", "F1", "frame_01" (checked first).
   2. **Top-level groups** named like that.
   3. If none: tell the user what layer comps and top-level groups exist and ask which ones are the frames.
   Show one line per PSD, for example "car-300x250: 4 frames (layer comps: Frame 1–4)". If PSDs have a different number of frames, say so.

**b. Ask (one AskUserQuestion call):**
   - **"What's the size target?"**
     - **Type the rule** (default) → the user types it, for example:
       `for 200kb ; target 135kb (300x250, 300x600, 970x250) for 150kb ; target 85kb`
     - **Same rule as last time** (only if `size-rules.txt` exists in this folder; show it in the question)
     - **One target for all**, then ask the KB
   - **"Is the target for all frames together, or for each frame?"**
     - **All frames together** (default: Frame 1 + 2 + 3 + 4 added up must be at or under the target)
     - **Each frame** (every single frame must be at or under the target)
   - **"Hide the logo, CTA, headline and legal in the frames?"**
     - **No, export the frames as they look** (default)
     - **Yes, background only**

**c. Read the rule.** Each `for <limit> ; target <target> (<sizes>)` part is one rule:
   - **limit** = the banner's total size limit (just for the report).
   - **target** = what the frame JPGs must fit in.
   - **sizes** = which banner sizes it applies to. A rule with no sizes applies to every size not listed in another rule.
   - The banner size of a PSD is its canvas size in pixels (for example 300×250). If that doesn't match any rule, check the PSD file name (like `car-300x250.psd`). If still no match, ask.
   - `kb` = 1024 bytes. `mb` = 1024 KB.

   Before exporting, show one table and ask to confirm: **PSD | size | limit | target | frames**. Example for the rule above:

   | PSD | Size | Limit | Target (frames) | Frames |
   |---|---|---|---|---|
   | car-300x250.psd | 300×250 | 200 KB | 135 KB together | 4 |
   | car-728x90.psd | 728×90 | 150 KB | 85 KB together | 4 |

   Save the rule text to `size-rules.txt` so it can be reused next time.

**d. Export.** Run `mkdir -p exports/frames`. For each PSD run `scripts/export-frames.jsx` with:
   `{"<full path>/exports/frames", "<psd name>", "<target in bytes>", "total" or "each", "<frames from a>", "<layers to hide, or empty>"}`
   - Files are named `<psd name>-frame1.jpg`, `<psd name>-frame2.jpg` … (1x, Save for Web JPEG, no colour profile).
   - It tries JPEG quality from 100 down and keeps the **highest quality that fits**. All frames of one PSD use the same quality, so they look consistent.
   - It returns one line per frame plus a total, for example `frame1=31.2KB frame2=35.0KB frame3=33.8KB frame4=29.1KB total=129.1KB quality=72 target=135KB fits=yes`.
   - The PSD itself is not changed. The layer comp or frame that was showing before is put back.

**e. If it doesn't fit even at quality 30** (`fits=no`), ask for that PSD: **go lower than quality 30**, **keep it at quality 30 (over the target)**, or **skip this PSD**. Show how far over it is.

**f. Results.** Add every frame file to the progress page (group "<psd name> — Frames") and to the Step 5 report: one row per frame, then a **Total** row per PSD with the target and whether it fits.

**Step 4 — Compress and optimize**
1. List the exported image files with their current sizes: `ls -lh exports/<prefix>*`. Then ask (one AskUserQuestion call):
   - **"What's the file size limit?"**:
     - **500 KB** (default)
     - **200 KB**
     - **1 MB**
     - **Custom** → the user types it, for example "300kb" or "1.5mb"
   - **"Which files should be compressed?"** (multiSelect): list the exported JPG/PNG files. Never list the files in `exports/frames` here: the frames export already met its own target. If only frames were exported, skip Step 4. By default select the background-only export(s). The guide version and the whole-image check version are just for checking, so leave them out unless the user picks them. PSD files are never compressed.
   - If they want to skip compressing, go to Step 5.
2. Before compressing, keep the originals: `mkdir -p exports/originals && cp <files> exports/originals/`
3. For each file that is already under the limit, leave it as it is and say so.
4. **JPEG files** — re-export from Photoshop at a lower quality (this looks better than compressing the JPEG again):
   1. Re-run `scripts/export.jsx` with the same arguments as in Step 3, but a lower quality. Check the size with `stat -f%z "<file>"` (bytes; 1 KB = 1024 bytes).
   2. Find the highest quality that fits: try halfway between 20 and the current quality, then go up or down by halves (about 5 tries). Never go below quality 30 without asking.
   3. If quality 30 is still too big, ask: **lower the quality more**, **make it smaller** (for example 2x → 1.5x, or a width you choose), or **keep it as it is**.
5. **PNG files** — PNG has no quality setting, so:
   1. If `pngquant` is installed (`which pngquant`), run `pngquant --quality=65-90 --strip --force --output "<file>" "<file>"`. It keeps transparency and usually shrinks PNGs a lot.
   2. Otherwise re-export as PNG-8 with `scripts/export.jsx` type `webpng8`, using the quality argument as the number of colors (start at 256, then 128, 64). Check the size each time.
   3. If it's still too big, ask: **convert to JPEG** (only if the image has no transparency that matters), **make it smaller**, or **keep it as it is**.
6. Report a short before → after list, for example: `car-whole@2x.jpg: 1.8 MB → 480 KB (quality 52)`. Tell the user the originals are in `exports/originals`.

**Step 5 — Re-check and report**
While doing Steps 3 and 4, keep notes for every exported file (board): expected pixel size, export settings, the size limit, and whether compression changed it (and how). Also note anything skipped or failed and why. Write these notes to `exports/<prefix>-log.txt` as you go.

Then check every exported JPEG and PNG (one row per board):
1. **Pixel size**: `sips -g pixelWidth -g pixelHeight "<file>"`. Compare with the expected size (PSD size × scale, or the width that was asked for). Mark ✗ if it's off by more than 1px.
2. **File size**: `stat -f%z "<file>"`. Show it in KB using **1 KB = 1024 bytes**, rounded to 1 decimal. Compare with the limit from Step 4.
3. **Look at the image** (open it with the Read tool to see it):
   - **Background-only files (the final output):** there must be **no** guide lines, logo, CTA, headline or legal. Only the background and the car. If any of them shows, mark it Failed.
   - **Check files** (with guides or everything visible): the logo, CTA, headline and legal are there, and the car is not bumping into them.
   - All files: no empty/transparent strips or obvious problems from Generative Fill, and the car is not cut off.
   If something looks wrong, describe it in one short line.
4. **Car clearance**: add the result of the overlap check from Step 1 (re-run `scripts/overlap-check.jsx` if the PSD changed since).

Then show the user a short table, one row per board:

| Board | Type | Full path | Pixel size | Final size (KB) | Limit | Changed by compression | Checks | Status |
|---|---|---|---|---|---|---|---|---|
| car-background@2x | Final | /Users/…/exports/car-…-background@2x.jpg | 3000×2000 ✓ | 482.3 | 500 KB | Yes: quality 60 → 52 | No guides ✓ No logo/CTA/headline/legal ✓ Car clear ✓ | OK |
| car-after-guides | Check only | /Users/…/exports/car-…-after-guides.png | 1500×1000 ✓ | 910.4 | — | No | Guides ✓ Car clear ✓ | OK |

Put the **Final** rows first.

**Frames export rows:** one row per frame (Type = "Frame", Limit column shows the target), and after each PSD's frames a **Total** row: `car-300x250 frames total | 129.1 KB | target 135 KB (limit 200 KB) | quality 72 | fits ✓`. Check each frame by opening it: right pixel size (1x = the PSD size), no guide lines, the right frame content (frame 2 is not the same picture as frame 1).

**With more than one PSD:** make one combined report. Start with a summary line ("3 PSDs: 2 OK, 1 Warning, 0 Failed"), then one table section per PSD (heading = PSD name), each with its rows as above. List skipped PSDs and skipped/failed boards below. Save it as `exports/batch-<YYYYMMDD-HHMM>-report.md`.

- Above the table, write one line: **"Sizes use 1 KB = 1024 bytes. Limit applied: [limit]."**
- **Changed by compression**: "No (already under limit)", "Yes: quality X → Y", "Yes: PNG-8, N colors", "Yes: pngquant", or "Yes: resized to …".
- **Status**: OK, Warning (with the reason), or Failed.
- Below the table, list every board that was **skipped or failed**, with which one and why (for example "car-layer.png — skipped: user chose to keep it over the limit" or "banner.jpg — failed: layer not found"). If none, write "Nothing skipped or failed."
- Save the same report as `exports/<prefix>-report.md` and tell the user where it is.

**Step 6 — Next**
Ask: "Do you want to do more tasks?" and show the menu again (multiple select). For the next job, the latest "after" picture becomes that task's "before" picture: copy it to a new prefix instead of making a new before snapshot.

To add more steps later, add a new **Step** block here between Step 5 and Step 6.

## 2. Rules for every task
- **Never click Photoshop's buttons or menus.** AppleScript cannot click inside Photoshop's panels. Always run the scripts below. Do not tell the user "I can't do that".
- Keep all scripts in a `scripts` folder inside this folder. If a script is missing, create it from the code in this file exactly.
- Run a script like this (change NAME and the arguments):

```bash
osascript -e 'tell application id "com.adobe.Photoshop" to do javascript file (POSIX file "'"$PWD"'/scripts/NAME.jsx") with arguments {"arg1", "arg2"}'
```

- Run a one-line check like this:

```bash
osascript -e 'tell application id "com.adobe.Photoshop" to do javascript "app.activeDocument.activeLayer.name"'
```

- Before a task, make sure the right layer is active. List layers with `app.activeDocument.layers` names and ask the user if it's unclear which layer to use.
- Permission error → the user must allow VS Code in System Settings > Privacy & Security > Automation > Adobe Photoshop.

## 3. Smart object check
Check if the active layer is a smart object:

```bash
osascript -e 'tell application id "com.adobe.Photoshop" to do javascript "app.activeDocument.activeLayer.kind == LayerKind.SMARTOBJECT"'
```

- For **Extend image** and **Generative Fill** (tasks that change pixels): if it's a smart object, open it and work inside it.
  1. Open contents: `do javascript "executeAction(stringIDToTypeID(\"placedLayerEditContents\"), new ActionDescriptor(), DialogModes.NO); app.activeDocument.name"`
  2. Do the task inside the opened document.
  3. Save and close it so the main PSD updates: `do javascript "app.activeDocument.close(SaveOptions.SAVECHANGES); \"closed\""`
  4. If the smart object grew past the main canvas, ask whether to enlarge the main canvas too.
  5. If it is a linked smart object (not embedded), saving changes the original linked file. Ask the user before saving.
- For **Add shadow or overlay** and **Move image to a guide**: do NOT open the smart object. Apply them to the smart object layer in the main PSD.

---

# Tasks

## Task: Replace with high-res image
Swap a blurry or low-res image for a high-res one, in the same position and size, so nothing needs to be dragged by hand.

**Ask:**
- Which layer is the old image? (List the layer names and let the user pick.)
- Which high-res file to use? (List image files in this folder with `ls *.jpg *.jpeg *.png *.tif *.psd *.webp 2>/dev/null`, or ask for the full path.)
- How should it fit the old image's area: **Fit** (whole image inside, default), **Fill** (cover the area, may crop edges), **Match width**, or **Match height**?

**Steps:**
1. Select the old layer as the active layer.
2. Run `scripts/replace-image.jsx` with `{"/full/path/to/image.jpg", "fit"}` (fit, fill, width or height).
3. The new image is placed as a smart object right above the old one, scaled and centered on the old image's position. The old layer is hidden, not deleted, so the user can compare or undo.
4. Read the script's result. If `gapW` or `gapH` is more than 0, the new image is not big enough to cover the old image's area (for example it is narrower or shorter). Ask the user:
   **"The new image doesn't fully cover the old one. It's missing about [gapW]px on the sides and [gapH]px on the top/bottom. Do you want to extend it using Generative Fill?"**
   - **No** → leave it as it is and go to step 6.
   - **Yes** → go to step 5.
5. Extend the new image to fill the gap:
   1. Make the new "(high res)" layer active and open its smart object contents (section 3, step 1).
   2. Convert the gap to the smart object's own pixels: `extraW = gapW / scale`, `extraH = gapH / scale` (scale is from the script result). Add about 2% extra so no thin edge is left.
   3. Ask the user where to add it, with these choices: **Split evenly** (default: half on each side), **Left only / Right only** for width, **Top only / Bottom only** for height.
   4. Run `scripts/extend.jsx` inside the smart object with `{left, top, right, bottom, ""}` (empty prompt lets Photoshop continue the background naturally; use the user's prompt if they gave one).
   5. Save and close the smart object (section 3, step 3).
   6. Run `scripts/fit-to-old.jsx` with `{"old layer name", "new layer name", "fill"}` so the extended image lines up exactly with the old image's position and size.
   7. Tell the user it's done and suggest they check the new edges, since generated areas can look a little soft on very large images.
6. Report the new layer's name and size. Ask if the user wants to delete the old hidden layer.

**Notes:**
- Position is matched by the visible pixels of each layer. If the old image was a cutout (transparent background) and the new one is a full photo with a background, or the other way around, the size will not match. Tell the user and offer Fill or a manual size.
- If the old layer had a layer mask, layer effects (shadow etc.), or blend mode, the script copies the blend mode, opacity and clipping. Masks and effects are not copied: tell the user and offer to add the shadow again with the shadow task.

## Task: Extend image
**Ask:** How many pixels to add on each side (left, top, right, bottom)? Any prompt for the new area (or leave empty)?
**Steps:**
1. Smart object check (section 3). Open it if needed.
2. Run `scripts/extend.jsx` with arguments `{left, top, right, bottom, "prompt"}`.
3. Save and close the smart object if one was opened.

## Task: Generative Fill
**Ask:** What area to fill (describe it, or use the selection the user already made)? What prompt (or empty to just remove/fill)?
**Steps:**
1. Smart object check (section 3). Open it if needed.
2. Make the selection (marquee/lasso with `doc.selection.select([...])`). Generative Fill fails with no selection.
3. Run `scripts/genfill.jsx` with arguments `{"prompt"}`.
4. A new "Generative Layer" should appear. Confirm by listing layer names.
5. Save and close the smart object if one was opened.

## Task: Add shadow or overlay
**Ask:** Shadow or overlay? Then:
- Shadow: angle (default 120), distance in px (default 20), size/blur in px (default 30), opacity % (default 50).
- Overlay: color (hex, default 000000), blend mode (Normal, Multiply, Overlay, Soft Light, Screen), opacity % (default 40).

**Steps:**
- Shadow: run `scripts/shadow.jsx` with `{angle, distance, size, opacity}` on the active layer. Note: this replaces any layer effects already on that layer. If the layer already has effects, warn the user first.
- Overlay: run `scripts/overlay.jsx` with `{"hex", "MODE", opacity}`. MODE is NORMAL, MULTIPLY, OVERLAY, SOFTLIGHT or SCREEN. It adds a new "Overlay" layer above the active layer, clipped to it.

## Task: Move image to a guide
**Ask first:** "Do you have a guide that the image needs to follow?"
- **Yes, the guides are already in the PSD** → list them (step 1) and ask which one to use.
- **Yes, but I'll tell you the position** → ask for the position in pixels and whether it's a vertical line (left/right) or a horizontal line (top/bottom). Add the guide (step 2).
- **No guide** → ask where to put the image instead (for example "center of the canvas" or "100px from the left"), add a guide there (step 2), then move to it.

**Then ask:** Which edge or point of the image to line up with the guide: left, right, top, bottom, or center?

**Steps:**
1. List guides: `do javascript "var g=app.activeDocument.guides,o=[];for(var i=0;i<g.length;i++)o.push(i+': '+(g[i].direction==Direction.VERTICAL?'vertical':'horizontal')+' at '+g[i].coordinate.as('px')+'px');o.length?o.join('\\n'):'no guides'"`
   If it says "no guides", tell the user and use the "No guide" path above.
2. Add a guide (when needed): `do javascript "app.preferences.rulerUnits=Units.PIXELS; app.activeDocument.guides.add(Direction.VERTICAL, UnitValue(500,'px')); app.activeDocument.guides.length-1"` (use Direction.HORIZONTAL for a top/bottom line; canvas center is half the document width or height). The result is the new guide's index.
3. Run `scripts/move-to-guide.jsx` with `{"edge", verticalGuideIndex, horizontalGuideIndex}`. Use -1 for a direction you don't want to move in.
4. Report how far the image moved.

## Task: Move image to a guide + extend if needed
Moves the background image to a guide, then fills any empty area that the move left at the canvas edges, so the final background has no blank strips.

**Ask:** the same questions as "Move image to a guide" (guide first, then which edge). Also confirm which layer is the background image if it's not clear (use the car/background layer from Step 0).

**Steps:**
1. Do steps 1–4 of "Move image to a guide".
2. **Check for empty areas:** run `scripts/coverage.jsx` with `{"<image layer>"}`. It returns how many pixels of canvas are not covered on each side, for example `left=0; top=0; right=180; bottom=0`.
   - All 0 → say "The image still covers the whole canvas, no extend needed" and finish.
   - Any side more than 0 → tell the user which sides and how much, and ask: **"Moving the image left [180]px empty on the right. Do you want to extend it using Generative Fill?"** Options: **Yes, extend** (default), **No, keep it**, **Move it back**.
3. **No, keep it** → finish, and note the empty area as a warning on the progress page and in the report.
   **Move it back** → run `scripts/move-to-guide.jsx` with the opposite offsets (or undo with `executeAction(charIDToTypeID("undo"), undefined, DialogModes.NO)`), then finish.
4. **Yes, extend:**
   1. Save the target box first: the area the image must cover, `x1 = min(layer left, 0)`, `y1 = min(layer top, 0)`, `x2 = max(layer right, canvas width)`, `y2 = max(layer bottom, canvas height)` (coverage.jsx prints this as `target=`).
   2. **If the image is a smart object:** open it (section 3), get its size, and work out `scale = layer width in the PSD / smart object width`. Add `gap / scale` pixels (plus about 2%) on each side that has a gap, with `scripts/extend.jsx` `{left, top, right, bottom, ""}`. Save and close it. Then run `scripts/fit-to-box.jsx` with `{"<image layer>", x1, y1, x2, y2}` so the extended image lines up exactly and the original part does not move.
   3. **If it is a normal (pixel) layer:** select the empty areas in the main PSD (the canvas minus the layer's box) and run `scripts/genfill.jsx` with `{""}`. A new Generative Layer is added above the image; tell the user.
5. Run `scripts/coverage.jsx` again. It should say 0 on every side. If not, say how much is still empty and offer to extend again.
6. Re-run the car sense check (Step 1, point 5), because the image moved.

## Job: Combine PSDs of different sizes
A separate job, not one of the menu tasks. It takes several PSDs of the **same scene in different sizes** (for example 16x9, 1x1, 4x5, 9x16) and joins them into **one big background** with no grey corners and no visible seams. Example: `example of combining/` (inputs in `input/`, every step in `steps/`).

**What the steps produce (from the example):**
| Step | Output file | What it is |
|---|---|---|
| 1. Combine | `<name>_combined.jpg` | All PSDs on one grey canvas, lined up so the scene matches. The base PSD stays at 1x, the others are scaled so the car is the same size. Grey = corners no PSD covers. |
| 2. Outlines | `<name>_outlines.jpg` | Same picture with a coloured box and label around each PSD. **Check only.** |
| 3. Smooth transition | `<name>_smooth_transition.jpg` | Seams blended, grey corners filled, canvas grown on the sides if asked. |
| 4. Generative extend | `<name>_generative_extend.jpg` | Canvas grown on top/bottom (or wherever asked) and filled. |
| Final | `final.jpg` | Same picture as step 4. **This is the deliverable.** |

The final has **no outlines, no grey, no logo/CTA/headline/legal**. The outlines picture is never the final.

**How to start:** when the user picks "Combine PSDs" in the menu, skip the image/layout questions and do this job instead. If they also picked other tasks, ask which to do first.

**Ask (one AskUserQuestion call, up to 4 questions, `multiSelect: true` as always):**
1. Which PSDs to combine? (list `ls -1 *.psd`; "All PSDs" is an option)
2. Which PSD is the base? (stays at 1x; default = the tallest). Recommend it in the question.
3. Which layer is the shared background image? It must have the same name in every PSD (list the layer names from `scripts/layers.jsx` and let the user pick). The PSDs are lined up by this layer: same photo, different crop and scale.
4. Which layers are reference-only (logo, CTA, headline, legal)? They are hidden so they never end up in the combined picture (same list as Step 0 point 3 of the normal flow).

Then ask by typing: **seam feather in px** (default 60) and **extra canvas** for step 3 and step 4, as `left, top, right, bottom` (default `0, 0, 0, 0` = only fill the grey gaps). The example used +720px wide in step 3 and +280px tall in step 4. Offer to try the example values only if the PSDs match the example sizes.

**Steps:**
1. **Combine.** `mkdir -p combine`. Prefix = `<name>-<YYYYMMDD-HHMM>`. Run `scripts/combine-psds.jsx` with `{".../combine/<prefix>-combined.psd", "<bg layer>", "<ref1>|<ref2>|...", feather, "<base psd path>", "<psd 2 path>", ...}`. It opens each PSD, hides the reference layers, scales each PSD by `base bg width / its bg width`, places it so the background layers coincide, adds a feathered mask to every PSD except the base, and fills the rest with grey. It returns `canvas=WxH` and one rectangle per PSD (`name=x1,y1,x2,y2,scale`). Keep these rectangles for step 2.
   - If it warns the width and height ratios differ, the background layers are not the same photo. Stop and ask the user.
   - Save the picture: `scripts/export.jsx` with `{".../combine/<prefix>_combined.jpg", "image", "jpg", 90, 1, ""}` while the combined document is active.
2. **Outlines.** Run `scripts/outlines.jsx` with `{".../combine/<prefix>_outlines.jpg", "<label 1>", "<hex 1>", x1, y1, x2, y2, "<label 2>", ...}` using the rectangles from step 1. Colours: 00BFFF, FFC800, 00FF78, FF14C8 in that order. Labels are the PSD names.
3. **Smooth transition.** Run `scripts/fill-gaps.jsx` with `{left, top, right, bottom, 10, ""}` using the step 3 extra canvas. It grows the canvas, then Generative Fill covers every area no PSD covers (plus 10px into the photo so it blends). Save `<prefix>_smooth_transition.jpg` the same way as step 1.
4. **Generative extend.** Run `scripts/fill-gaps.jsx` again with the step 4 extra canvas. If both extras are 0, skip this step and say so. Save `<prefix>_generative_extend.jpg`, and copy it to `final.jpg`: `cp combine/<prefix>_generative_extend.jpg combine/<prefix>-final.jpg`.
5. **Check (open each picture with the Read tool).** Combined: the PSDs line up (no doubled car, no step in the horizon). Final: no grey, no transparent strips, no visible seams, no outlines, car not cut off, generated areas look natural. Report pixel size with `sips -g pixelWidth -g pixelHeight` and file size in KB (1 KB = 1024 bytes). Status OK / Warning / Failed.
6. Show the user the four step pictures and the final, tell them where `combine/` is, and run `open combine`. Ask whether to save the combined PSD (it is already saved in `combine/`) and whether to compress the final (Step 4 of the normal flow).

**Progress page:** use the same progress page (https://chrstphrgrcvllrn.github.io/collection/progress/). Steps: Prepare, Combine, Outlines, Smooth transition, Generative extend, Check and report. Image groups: "Final output" (final), "Steps" (combined, smooth transition, generative extend), "Check only" (outlines).

**Notes:**
- Generative Fill on a very large grey area can look soft or repeat. If it does, undo and run `fill-gaps.jsx` per side (one side non-zero, the others 0), or select a smaller area first and use the Generative Fill task.
- The lining-up needs the same photo in every PSD. If the PSDs have no shared background layer, ask the user for a scale and offset per PSD instead (tell them this is not built yet).
- These scripts were written from the example and have not been run yet. Test on the example PSDs first and compare with `steps/final.jpg`.

## Task template (copy this to add a new task)
```
## Task: NAME
**Ask:** what to ask the user.
**Steps:**
1. ...
2. Run `scripts/NAME.jsx` with `{...}`.
```
Also add the task name to the menu in section 1. (The menu shows up to 4 choices at once. With more tasks, first ask the group, e.g. "Image" or "Effects", then the task.)

---

# Scripts

## scripts/genfill.jsx
```javascript
// Generative Fill on the current selection. arguments[0] = prompt text.
var promptText = (typeof arguments !== "undefined" && arguments.length > 0) ? String(arguments[0]) : "";
function s(id) { return stringIDToTypeID(id); }
var desc = new ActionDescriptor();
var ref = new ActionReference();
ref.putEnumerated(s("document"), s("ordinal"), s("targetEnum"));
desc.putReference(s("null"), ref);
desc.putString(s("prompt"), promptText);
desc.putString(s("serviceID"), "clio");
desc.putEnumerated(s("workflow"), s("genWorkflow"), s("in_painting"));
var clio = new ActionDescriptor();
clio.putString(s("gi_PROMPT"), promptText);
clio.putString(s("gi_MODE"), "ginp");
clio.putInteger(s("gi_SEED"), -1);
clio.putInteger(s("gi_NUM_STEPS"), -1);
clio.putInteger(s("gi_GUIDANCE"), 6);
clio.putInteger(s("gi_SIMILARITY"), 0);
clio.putBoolean(s("gi_CROP"), false);
clio.putBoolean(s("gi_DILATE"), false);
clio.putInteger(s("gi_CONTENT_PRESERVE"), 0);
clio.putBoolean(s("gi_ENABLE_PROMPT_FILTER"), true);
var opts = new ActionDescriptor();
opts.putObject(s("clio"), s("clio"), clio);
desc.putObject(s("serviceOptionsList"), s("target"), opts);
executeAction(s("syntheticFill"), desc, DialogModes.NO);
"done";
```

## scripts/extend.jsx
```javascript
// Extend canvas and generatively fill the new area.
// arguments: [left, top, right, bottom, prompt]
var a = (typeof arguments !== "undefined") ? arguments : [];
var L = Number(a[0] || 0), T = Number(a[1] || 0), R = Number(a[2] || 0), B = Number(a[3] || 0);
var promptText = a.length > 4 ? String(a[4]) : "";
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
var W = doc.width.as("px"), H = doc.height.as("px");
var newW = W + L + R, newH = H + T + B;
doc.resizeCanvas(UnitValue(W + L, "px"), UnitValue(H + T, "px"), AnchorPosition.BOTTOMRIGHT);
doc.resizeCanvas(UnitValue(newW, "px"), UnitValue(newH, "px"), AnchorPosition.TOPLEFT);
// Select the new area, with a 10px overlap into the original so it blends.
var o = 10;
doc.selection.select([[0,0],[newW,0],[newW,newH],[0,newH]]);
var x1 = L + (L > 0 ? o : 0), y1 = T + (T > 0 ? o : 0);
var x2 = L + W - (R > 0 ? o : 0), y2 = T + H - (B > 0 ? o : 0);
doc.selection.select([[x1,y1],[x2,y1],[x2,y2],[x1,y2]], SelectionType.DIMINISH);
// Generative Fill (same command as genfill.jsx; update both if one changes).
function s(id) { return stringIDToTypeID(id); }
var desc = new ActionDescriptor();
var ref = new ActionReference();
ref.putEnumerated(s("document"), s("ordinal"), s("targetEnum"));
desc.putReference(s("null"), ref);
desc.putString(s("prompt"), promptText);
desc.putString(s("serviceID"), "clio");
desc.putEnumerated(s("workflow"), s("genWorkflow"), s("in_painting"));
var clio = new ActionDescriptor();
clio.putString(s("gi_PROMPT"), promptText);
clio.putString(s("gi_MODE"), "ginp");
clio.putInteger(s("gi_SEED"), -1);
clio.putInteger(s("gi_NUM_STEPS"), -1);
clio.putInteger(s("gi_GUIDANCE"), 6);
clio.putInteger(s("gi_SIMILARITY"), 0);
clio.putBoolean(s("gi_CROP"), false);
clio.putBoolean(s("gi_DILATE"), false);
clio.putInteger(s("gi_CONTENT_PRESERVE"), 0);
clio.putBoolean(s("gi_ENABLE_PROMPT_FILTER"), true);
var opts = new ActionDescriptor();
opts.putObject(s("clio"), s("clio"), clio);
desc.putObject(s("serviceOptionsList"), s("target"), opts);
executeAction(s("syntheticFill"), desc, DialogModes.NO);
"done";
```

## scripts/shadow.jsx
```javascript
// Drop shadow on the active layer. arguments: [angle, distance, size, opacity]
var a = (typeof arguments !== "undefined") ? arguments : [];
var angle = Number(a[0] || 120), distance = Number(a[1] || 20), size = Number(a[2] || 30), opacity = Number(a[3] || 50);
function s(id) { return stringIDToTypeID(id); }
var d = new ActionDescriptor();
var r = new ActionReference();
r.putProperty(s("property"), s("layerEffects"));
r.putEnumerated(s("layer"), s("ordinal"), s("targetEnum"));
d.putReference(s("null"), r);
var fx = new ActionDescriptor();
fx.putUnitDouble(s("scale"), s("percentUnit"), 100);
var ds = new ActionDescriptor();
ds.putBoolean(s("enabled"), true);
ds.putEnumerated(s("mode"), s("blendMode"), s("multiply"));
var c = new ActionDescriptor();
c.putDouble(s("red"), 0); c.putDouble(s("green"), 0); c.putDouble(s("blue"), 0);
ds.putObject(s("color"), s("RGBColor"), c);
ds.putUnitDouble(s("opacity"), s("percentUnit"), opacity);
ds.putBoolean(s("useGlobalAngle"), false);
ds.putUnitDouble(s("localLightingAngle"), s("angleUnit"), angle);
ds.putUnitDouble(s("distance"), s("pixelsUnit"), distance);
ds.putUnitDouble(s("chokeMatte"), s("pixelsUnit"), 0);
ds.putUnitDouble(s("blur"), s("pixelsUnit"), size);
fx.putObject(s("dropShadow"), s("dropShadow"), ds);
d.putObject(s("to"), s("layerEffects"), fx);
executeAction(s("set"), d, DialogModes.NO);
"done";
```

## scripts/overlay.jsx
```javascript
// Color overlay layer above the active layer, clipped to it. arguments: [hex, MODE, opacity]
var a = (typeof arguments !== "undefined") ? arguments : [];
var hex = String(a[0] || "000000").replace("#", "");
var mode = String(a[1] || "NORMAL").toUpperCase();
var opacity = Number(a[2] || 40);
var doc = app.activeDocument;
var base = doc.activeLayer;
var lyr = doc.artLayers.add();
lyr.name = "Overlay";
lyr.move(base, ElementPlacement.PLACEBEFORE);
var col = new SolidColor();
col.rgb.hexValue = hex;
doc.selection.selectAll();
doc.selection.fill(col);
doc.selection.deselect();
lyr.blendMode = BlendMode[mode] || BlendMode.NORMAL;
lyr.opacity = opacity;
lyr.grouped = true; // clip to the layer below
"done";
```

## scripts/replace-image.jsx
```javascript
// Replace the active layer's image with a high-res file, same position and size.
// arguments: [filePath, mode]  mode: fit (default), fill, width, height
var a = (typeof arguments !== "undefined") ? arguments : [];
var f = new File(String(a[0]));
var mode = String(a[1] || "fit").toLowerCase();
if (!f.exists) throw new Error("File not found: " + f.fsName);
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
var old = doc.activeLayer;
function box(l) { var b = l.bounds; var x1 = b[0].as("px"), y1 = b[1].as("px"), x2 = b[2].as("px"), y2 = b[3].as("px");
  return { w: x2 - x1, h: y2 - y1, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2 }; }
var ob = box(old);
if (ob.w <= 0 || ob.h <= 0) throw new Error("The old layer looks empty. Pick the layer that holds the image.");

// Place the new file as an embedded smart object.
function s(id) { return stringIDToTypeID(id); }
var d = new ActionDescriptor();
d.putPath(s("null"), f);
d.putBoolean(s("linked"), false);
executeAction(s("placeEvent"), d, DialogModes.NO);
var nl = doc.activeLayer;
nl.move(old, ElementPlacement.PLACEBEFORE);

// Scale to the old image's area.
var nb = box(nl);
var sx = ob.w / nb.w, sy = ob.h / nb.h, sc;
if (mode == "fill") sc = Math.max(sx, sy);
else if (mode == "width") sc = sx;
else if (mode == "height") sc = sy;
else sc = Math.min(sx, sy);
nl.resize(sc * 100, sc * 100, AnchorPosition.MIDDLECENTER);

// Center on the old image's position.
nb = box(nl);
nl.translate(UnitValue(ob.cx - nb.cx, "px"), UnitValue(ob.cy - nb.cy, "px"));

// Copy simple settings, hide the old layer.
try { nl.blendMode = old.blendMode; } catch (e) {}
try { nl.opacity = old.opacity; } catch (e) {}
try { if (old.grouped) nl.grouped = true; } catch (e) {}
nl.name = old.name + " (high res)";
old.visible = false;
nb = box(nl);
// Report any gap where the new image does not cover the old area (document px),
// plus the scale used, so the missing part can be extended with Generative Fill.
var gapW = Math.max(0, Math.round(ob.w - nb.w)), gapH = Math.max(0, Math.round(ob.h - nb.h));
"layer=" + nl.name + "; size=" + Math.round(nb.w) + "x" + Math.round(nb.h) +
"; gapW=" + gapW + "; gapH=" + gapH + "; scale=" + sc;
```

## scripts/fit-to-old.jsx
```javascript
// Re-fit a layer onto the old (hidden) layer's position and size after it was extended.
// arguments: [oldLayerName, newLayerName, mode]  mode: fill (default), fit, width, height
var a = (typeof arguments !== "undefined") ? arguments : [];
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
function find(n, set) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
  if (l.name == n) return l; if (l.typename == "LayerSet") { var r = find(n, l); if (r) return r; } } return null; }
var old = find(String(a[0]), doc), nl = find(String(a[1]), doc);
if (!old || !nl) throw new Error("Layer not found");
var mode = String(a[2] || "fill").toLowerCase();
function box(l) { var b = l.bounds; var x1 = b[0].as("px"), y1 = b[1].as("px"), x2 = b[2].as("px"), y2 = b[3].as("px");
  return { w: x2 - x1, h: y2 - y1, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2 }; }
var ob = box(old), nb = box(nl);
var sx = ob.w / nb.w, sy = ob.h / nb.h;
var sc = mode == "fit" ? Math.min(sx, sy) : mode == "width" ? sx : mode == "height" ? sy : Math.max(sx, sy);
nl.resize(sc * 100, sc * 100, AnchorPosition.MIDDLECENTER);
nb = box(nl);
nl.translate(UnitValue(ob.cx - nb.cx, "px"), UnitValue(ob.cy - nb.cy, "px"));
nb = box(nl);
"size=" + Math.round(nb.w) + "x" + Math.round(nb.h);
```

## scripts/snapshot.jsx
```javascript
// Save a flat PNG picture of the active PSD (what is visible now).
// arguments: [outPath, withGuides]  withGuides: "yes" draws the guides as cyan lines
var a = (typeof arguments !== "undefined") ? arguments : [];
var outPath = String(a[0]);
var withGuides = String(a[1] || "no").toLowerCase() == "yes";
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
var W = doc.width.as("px"), H = doc.height.as("px");
var guides = [];
for (var i = 0; i < doc.guides.length; i++)
  guides.push({ v: doc.guides[i].direction == Direction.VERTICAL, c: doc.guides[i].coordinate.as("px") });
var dup = doc.duplicate("snapshot", true); // merged copy, the original is not changed
app.activeDocument = dup;
if (withGuides && guides.length) {
  var t = Math.max(2, Math.round(Math.min(W, H) / 400)); // line thickness
  var lyr = dup.artLayers.add();
  lyr.name = "guides";
  var cyan = new SolidColor(); cyan.rgb.hexValue = "00BFFF";
  for (var j = 0; j < guides.length; j++) {
    var g = guides[j], h = t / 2;
    var r = g.v ? [[g.c - h, 0], [g.c + h, 0], [g.c + h, H], [g.c - h, H]]
                : [[0, g.c - h], [W, g.c - h], [W, g.c + h], [0, g.c + h]];
    dup.selection.select(r);
    dup.selection.fill(cyan);
  }
  dup.selection.deselect();
}
dup.flatten();
dup.saveAs(new File(outPath), new PNGSaveOptions(), true);
dup.close(SaveOptions.DONOTSAVECHANGES);
app.activeDocument = doc;
"saved " + outPath;
```

## scripts/compare.jsx
```javascript
// Make one side-by-side comparison image with a label above each picture.
// arguments: [outPath, label1, file1, label2, file2, (label3, file3 ...)]
var a = (typeof arguments !== "undefined") ? arguments : [];
var outPath = String(a[0]);
var items = [];
for (var i = 1; i + 1 < a.length; i += 2) items.push({ label: String(a[i]), file: new File(String(a[i + 1])) });
if (items.length < 2) throw new Error("Need at least two pictures to compare");
var keep = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;

// Size each panel: max 1500px wide.
var maxPanel = 1500, gap = 40, header = 90, panels = [], maxH = 0, totalW = gap;
for (var k = 0; k < items.length; k++) {
  var d = app.open(items[k].file);
  var w = d.width.as("px"), h = d.height.as("px");
  d.close(SaveOptions.DONOTSAVECHANGES);
  var pw = Math.min(w, maxPanel), ph = h * pw / w;
  panels.push({ w: pw, h: ph, x: totalW });
  totalW += pw + gap;
  if (ph > maxH) maxH = ph;
}
var totalH = header + maxH + gap;
var doc = app.documents.add(UnitValue(totalW, "px"), UnitValue(totalH, "px"), 72, "Comparison",
  NewDocumentMode.RGB, DocumentFill.WHITE);
function s(id) { return stringIDToTypeID(id); }
for (var n = 0; n < items.length; n++) {
  var d2 = new ActionDescriptor();
  d2.putPath(s("null"), items[n].file);
  d2.putBoolean(s("linked"), false);
  executeAction(s("placeEvent"), d2, DialogModes.NO);
  var lyr = doc.activeLayer, b = lyr.bounds;
  var lw = b[2].as("px") - b[0].as("px");
  lyr.resize(panels[n].w / lw * 100, panels[n].w / lw * 100, AnchorPosition.TOPLEFT);
  b = lyr.bounds;
  lyr.translate(UnitValue(panels[n].x - b[0].as("px"), "px"), UnitValue(header - b[1].as("px"), "px"));
  var t = doc.artLayers.add();
  t.kind = LayerKind.TEXT;
  t.textItem.contents = items[n].label;
  t.textItem.size = UnitValue(40, "px");
  var black = new SolidColor(); black.rgb.hexValue = "222222";
  t.textItem.color = black;
  t.textItem.position = [UnitValue(panels[n].x, "px"), UnitValue(60, "px")];
}
doc.flatten();
doc.saveAs(new File(outPath), new PNGSaveOptions(), true);
doc.close(SaveOptions.DONOTSAVECHANGES);
app.activeDocument = keep;
"saved " + outPath;
```

## scripts/export.jsx
```javascript
// Export the whole image, one layer, or a copy of the PSD.
// arguments: [outPath, what, type, quality, scale, width]
//   what: "background:<name>|<name>..." (hide those layers), "image", "layer:<layer name>", or "psd"
//   type: webjpg, webpng, webpng8 (quality = number of colors), jpg, png or psd
//   quality: 0-100 (JPEG, default 60);  scale: 1, 2, 0.5 ... (default 1);  width: px or "" (wins over scale)
var a = (typeof arguments !== "undefined") ? arguments : [];
var outPath = String(a[0]), what = String(a[1] || "image");
var fmt = String(a[2] || "webjpg").toLowerCase();
var q = (a.length > 3 && String(a[3]) !== "") ? Number(a[3]) : 60;
var scale = Number(a[4] || 1), width = Number(a[5] || 0);
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;

if (what == "psd") {
  var po = new PhotoshopSaveOptions(); po.layers = true;
  doc.saveAs(new File(outPath), po, true); // saves a copy, the open PSD is unchanged
  "saved " + outPath;
} else {
  var out;
  if (what.indexOf("layer:") == 0) {
    var name = what.substring(6);
    function find(n, set) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
      if (l.name == n) return l; if (l.typename == "LayerSet") { var r = find(n, l); if (r) return r; } } return null; }
    var lyr = find(name, doc);
    if (!lyr) throw new Error("Layer not found: " + name);
    out = app.documents.add(doc.width, doc.height, doc.resolution, "export", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
    app.activeDocument = doc;
    var copy = lyr.duplicate(out, ElementPlacement.PLACEATBEGINNING);
    app.activeDocument = out;
    copy.visible = true;
    // remove the empty starting layer, then trim to the layer's edges
    for (var k = out.layers.length - 1; k >= 0; k--) if (out.layers[k] != copy && out.layers.length > 1) out.layers[k].remove();
    out.trim(TrimType.TRANSPARENT);
  } else if (what.indexOf("background:") == 0) {
    // Hide the reference layers (logo, CTA, headline, legal...), copy, then show them again.
    var names = what.substring(11).split("|");
    function findAll(n, set, list) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
      if (l.name == n) list.push(l); if (l.typename == "LayerSet") findAll(n, l, list); } return list; }
    var hidden = [], missing = [];
    for (var h = 0; h < names.length; h++) {
      if (!names[h]) continue;
      var found = findAll(names[h], doc, []);
      if (!found.length) missing.push(names[h]);
      for (var f = 0; f < found.length; f++) if (found[f].visible) { found[f].visible = false; hidden.push(found[f]); }
    }
    try {
      out = doc.duplicate("export", true); // merged copy: guides are not part of the pixels
    } finally {
      app.activeDocument = doc;
      for (var r = 0; r < hidden.length; r++) hidden[r].visible = true; // restore
    }
    app.activeDocument = out;
    if (missing.length) $.writeln("Not found (skipped): " + missing.join(", "));
  } else {
    out = doc.duplicate("export", true); // merged copy of what is visible
    app.activeDocument = out;
  }
  if (width > 0) out.resizeImage(UnitValue(width, "px"), null, null, ResampleMethod.BICUBICAUTOMATIC);
  else if (scale != 1) out.resizeImage(UnitValue(out.width.as("px") * scale, "px"), null, null, ResampleMethod.BICUBICAUTOMATIC);
  if (fmt == "webjpg" || fmt == "webpng" || fmt == "webpng8") {
    // Save for Web (legacy)
    var wo = new ExportOptionsSaveForWeb();
    if (fmt == "webjpg") {
      out.flatten();
      wo.format = SaveDocumentType.JPEG;
      wo.quality = Math.max(0, Math.min(100, q));
      wo.optimized = true;
    } else if (fmt == "webpng8") {
      // PNG-8 for compressing: the quality argument is the number of colors (2-256)
      wo.format = SaveDocumentType.PNG;
      wo.PNG8 = true;
      wo.colors = Math.max(2, Math.min(256, (a.length > 3 && String(a[3]) !== "") ? Number(a[3]) : 256));
      wo.colorReduction = ColorReductionType.SELECTIVE;
      wo.dither = Dither.DIFFUSION;
      wo.ditherAmount = 80;
      wo.transparency = true;
    } else {
      wo.format = SaveDocumentType.PNG;
      wo.PNG8 = false; // PNG-24
      wo.transparency = true;
    }
    wo.includeProfile = false;
    out.exportDocument(new File(outPath), ExportType.SAVEFORWEB, wo);
  } else if (fmt == "jpg" || fmt == "jpeg") {
    out.flatten();
    var jo = new JPEGSaveOptions(); jo.quality = Math.max(1, Math.min(12, Math.round(q / 100 * 12)));
    out.saveAs(new File(outPath), jo, true);
  } else {
    out.saveAs(new File(outPath), new PNGSaveOptions(), true);
  }
  out.close(SaveOptions.DONOTSAVECHANGES);
  app.activeDocument = doc;
  "saved " + outPath;
}
```

## scripts/layers.jsx
```javascript
// List every layer: path, kind, visible, bounds. One per line.
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
var out = [];
function walk(set, path) {
  for (var i = 0; i < set.layers.length; i++) {
    var l = set.layers[i], p = path ? path + " / " + l.name : l.name, kind = "group";
    if (l.typename != "LayerSet") kind = String(l.kind).replace("LayerKind.", "").toLowerCase();
    var b = l.bounds;
    out.push(p + " | " + kind + " | " + (l.visible ? "visible" : "hidden") + " | " +
      Math.round(b[0].as("px")) + "," + Math.round(b[1].as("px")) + " to " + Math.round(b[2].as("px")) + "," + Math.round(b[3].as("px")));
    if (l.typename == "LayerSet") walk(l, p);
  }
}
walk(doc, "");
out.join("\n");
```

## scripts/overlap-check.jsx
```javascript
// Check if the car layer overlaps the reference layers (box check on visible pixels).
// arguments: [carLayerName, "Logo|CTA|Headline|Legal"]
var a = (typeof arguments !== "undefined") ? arguments : [];
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
function find(n, set) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
  if (l.name == n) return l; if (l.typename == "LayerSet") { var r = find(n, l); if (r) return r; } } return null; }
function box(l) { var b = l.bounds; return [b[0].as("px"), b[1].as("px"), b[2].as("px"), b[3].as("px")]; }
var car = find(String(a[0]), doc);
if (!car) throw new Error("Car layer not found: " + a[0]);
var c = box(car), res = [];
var refs = String(a[1] || "").split("|");
for (var i = 0; i < refs.length; i++) {
  if (!refs[i]) continue;
  var r = find(refs[i], doc);
  if (!r) { res.push(refs[i] + ": not found"); continue; }
  var b = box(r);
  var ox = Math.min(c[2], b[2]) - Math.max(c[0], b[0]);
  var oy = Math.min(c[3], b[3]) - Math.max(c[1], b[1]);
  if (ox > 0 && oy > 0) res.push(refs[i] + ": OVERLAPS by " + Math.round(ox) + "px wide x " + Math.round(oy) + "px tall");
  else res.push(refs[i] + ": clear (gap " + Math.round(Math.max(-ox, -oy, 0)) + "px)");
}
res.join("\n");
```
Note: this compares the rectangles around each layer. If the car has a transparent background, its rectangle can touch a logo even when the car itself doesn't. When it says OVERLAPS, open the "after-guides" picture with the Read tool to confirm before telling the user.

## scripts/frames.jsx
```javascript
// Find the frames in the active PSD: layer comps first, then top-level groups.
// Returns "comps:Frame 1|Frame 2|..." or "groups:Frame 1|..." or "none; comps=...; groups=..."
var doc = app.activeDocument;
var re = /^\s*(frame|fr|f)[\s_\-]*0*(\d+)\b/i;
function pick(names) {
  var hits = [];
  for (var i = 0; i < names.length; i++) { var m = names[i].match(re); if (m) hits.push({ n: Number(m[2]), name: names[i] }); }
  hits.sort(function (a, b) { return a.n - b.n; });
  var out = []; for (var j = 0; j < hits.length; j++) out.push(hits[j].name);
  return out;
}
var comps = [], groups = [];
for (var c = 0; c < doc.layerComps.length; c++) comps.push(doc.layerComps[c].name);
for (var g = 0; g < doc.layers.length; g++) if (doc.layers[g].typename == "LayerSet") groups.push(doc.layers[g].name);
var fc = pick(comps), fg = pick(groups);
if (fc.length) "comps:" + fc.join("|");
else if (fg.length) "groups:" + fg.join("|");
else "none; comps=" + comps.join("|") + "; groups=" + groups.join("|");
```

## scripts/export-frames.jsx
```javascript
// Export every frame as a 1x Save for Web JPEG, at the highest quality that meets the target.
// arguments: [outDir, baseName, targetBytes, "total"|"each", "comps:A|B|C" or "groups:A|B|C", "hide1|hide2" or "", minQuality(default 30)]
var a = (typeof arguments !== "undefined") ? arguments : [];
var outDir = String(a[0]), base = String(a[1]), target = Number(a[2]);
var mode = String(a[3] || "total").toLowerCase();
var spec = String(a[4] || ""), hideList = String(a[5] || "").split("|");
var minQ = (a.length > 6 && String(a[6]) !== "") ? Number(a[6]) : 30;
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
var kind = spec.split(":")[0], names = spec.substring(kind.length + 1).split("|");
if (!names.length || !names[0]) throw new Error("No frames given");

function findAll(n, set, list) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
  if (l.name == n) list.push(l); if (l.typename == "LayerSet") findAll(n, l, list); } return list; }
function findComp(n) { for (var i = 0; i < doc.layerComps.length; i++) if (doc.layerComps[i].name == n) return doc.layerComps[i]; return null; }
function topGroup(n) { for (var i = 0; i < doc.layers.length; i++) if (doc.layers[i].typename == "LayerSet" && doc.layers[i].name == n) return doc.layers[i]; return null; }

// 1. Make a flat copy of each frame (the PSD is restored after each one).
var flats = [];
var startState = doc.activeHistoryState;
try {
  for (var f = 0; f < names.length; f++) {
    app.activeDocument = doc;
    if (kind == "comps") {
      var comp = findComp(names[f]); if (!comp) throw new Error("Layer comp not found: " + names[f]);
      comp.apply();
    } else {
      for (var k = 0; k < names.length; k++) { var grp = topGroup(names[k]); if (!grp) throw new Error("Group not found: " + names[k]); grp.visible = (k == f); }
    }
    for (var h = 0; h < hideList.length; h++) if (hideList[h]) { var found = findAll(hideList[h], doc, []); for (var x = 0; x < found.length; x++) found[x].visible = false; }
    var dup = doc.duplicate(base + "-frame" + (f + 1), true); // merged copy; guides are not pixels
    dup.flatten();
    flats.push(dup);
    app.activeDocument = doc;
    doc.activeHistoryState = startState; // put the PSD back as it was
  }
} catch (e) {
  for (var z = 0; z < flats.length; z++) flats[z].close(SaveOptions.DONOTSAVECHANGES);
  app.activeDocument = doc; doc.activeHistoryState = startState;
  throw e;
}

// 2. Export all frames at one quality and measure them.
function exportAll(q) {
  var sizes = [];
  for (var i = 0; i < flats.length; i++) {
    app.activeDocument = flats[i];
    var o = new ExportOptionsSaveForWeb();
    o.format = SaveDocumentType.JPEG; o.quality = q; o.optimized = true; o.includeProfile = false;
    var file = new File(outDir + "/" + base + "-frame" + (i + 1) + ".jpg");
    flats[i].exportDocument(file, ExportType.SAVEFORWEB, o);
    sizes.push(new File(file.fsName).length);
  }
  return sizes;
}
function fits(s) {
  if (mode == "each") { for (var i = 0; i < s.length; i++) if (s[i] > target) return false; return true; }
  var t = 0; for (var j = 0; j < s.length; j++) t += s[j]; return t <= target;
}

// 3. Find the highest quality that fits (binary search between minQ and 100).
var best = -1, lo = minQ, hi = 100;
if (fits(exportAll(100))) best = 100;
else {
  while (lo <= hi) { var mid = Math.floor((lo + hi) / 2); if (fits(exportAll(mid))) { best = mid; lo = mid + 1; } else hi = mid - 1; }
}
var q = best >= 0 ? best : minQ;
var sizes = exportAll(q); // final files at the chosen quality

for (var c2 = 0; c2 < flats.length; c2++) flats[c2].close(SaveOptions.DONOTSAVECHANGES);
app.activeDocument = doc;

function kb(b) { return (Math.round(b / 1024 * 10) / 10) + "KB"; }
var out = [], total = 0;
for (var s = 0; s < sizes.length; s++) { out.push("frame" + (s + 1) + "=" + kb(sizes[s])); total += sizes[s]; }
out.push("total=" + kb(total), "quality=" + q, "target=" + kb(target) + (mode == "each" ? " each" : " total"), "fits=" + (best >= 0 ? "yes" : "no"));
out.join(" ");
```

## scripts/coverage.jsx
```javascript
// How much of the canvas is NOT covered by a layer, on each side.
// arguments: [layerName]  (empty = active layer)
var a = (typeof arguments !== "undefined") ? arguments : [];
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
function find(n, set) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
  if (l.name == n) return l; if (l.typename == "LayerSet") { var r = find(n, l); if (r) return r; } } return null; }
var lyr = a.length && String(a[0]) ? find(String(a[0]), doc) : doc.activeLayer;
if (!lyr) throw new Error("Layer not found: " + a[0]);
var W = doc.width.as("px"), H = doc.height.as("px"), b = lyr.bounds;
var x1 = b[0].as("px"), y1 = b[1].as("px"), x2 = b[2].as("px"), y2 = b[3].as("px");
var L = Math.max(0, Math.ceil(x1)), T = Math.max(0, Math.ceil(y1));
var R = Math.max(0, Math.ceil(W - x2)), B = Math.max(0, Math.ceil(H - y2));
"left=" + L + "; top=" + T + "; right=" + R + "; bottom=" + B +
"; layer=" + Math.round(x1) + "," + Math.round(y1) + "," + Math.round(x2) + "," + Math.round(y2) +
"; target=" + Math.round(Math.min(x1, 0)) + "," + Math.round(Math.min(y1, 0)) + "," + Math.round(Math.max(x2, W)) + "," + Math.round(Math.max(y2, H)) +
"; canvas=" + W + "x" + H;
```

## scripts/fit-to-box.jsx
```javascript
// Scale and move a layer so it covers a box exactly (keeps proportions, fills the box).
// arguments: [layerName, x1, y1, x2, y2]
var a = (typeof arguments !== "undefined") ? arguments : [];
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
function find(n, set) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
  if (l.name == n) return l; if (l.typename == "LayerSet") { var r = find(n, l); if (r) return r; } } return null; }
var lyr = find(String(a[0]), doc);
if (!lyr) throw new Error("Layer not found: " + a[0]);
var tx1 = Number(a[1]), ty1 = Number(a[2]), tx2 = Number(a[3]), ty2 = Number(a[4]);
function box(l) { var b = l.bounds; return [b[0].as("px"), b[1].as("px"), b[2].as("px"), b[3].as("px")]; }
var b = box(lyr);
var sc = Math.max((tx2 - tx1) / (b[2] - b[0]), (ty2 - ty1) / (b[3] - b[1]));
lyr.resize(sc * 100, sc * 100, AnchorPosition.MIDDLECENTER);
b = box(lyr);
lyr.translate(UnitValue((tx1 + tx2) / 2 - (b[0] + b[2]) / 2, "px"), UnitValue((ty1 + ty2) / 2 - (b[1] + b[3]) / 2, "px"));
b = box(lyr);
"box=" + Math.round(b[0]) + "," + Math.round(b[1]) + "," + Math.round(b[2]) + "," + Math.round(b[3]);
```

## scripts/move-to-guide.jsx
```javascript
// Move the active layer so an edge/center lines up with guides.
// arguments: [edge, verticalGuideIndex, horizontalGuideIndex]  (-1 = skip that direction)
// edge: left, right, top, bottom, center
var a = (typeof arguments !== "undefined") ? arguments : [];
var edge = String(a[0] || "left").toLowerCase();
var vi = Number(a.length > 1 ? a[1] : -1), hi = Number(a.length > 2 ? a[2] : -1);
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
var lyr = doc.activeLayer;
var b = lyr.bounds;
var left = b[0].as("px"), top = b[1].as("px"), right = b[2].as("px"), bottom = b[3].as("px");
var dx = 0, dy = 0;
if (vi >= 0) {
  var gx = doc.guides[vi].coordinate.as("px");
  if (edge == "right") dx = gx - right;
  else if (edge == "center") dx = gx - (left + right) / 2;
  else dx = gx - left;
}
if (hi >= 0) {
  var gy = doc.guides[hi].coordinate.as("px");
  if (edge == "bottom") dy = gy - bottom;
  else if (edge == "center") dy = gy - (top + bottom) / 2;
  else dy = gy - top;
}
lyr.translate(UnitValue(dx, "px"), UnitValue(dy, "px"));
"moved " + dx + "," + dy;
```

---

## scripts/combine-psds.jsx
```javascript
// Combine PSDs of different sizes into one canvas, lined up by a shared background layer.
// arguments: [outPsd, bgLayerName, "hide1|hide2", featherPx, basePsd, otherPsd1, otherPsd2, ...]
var a = (typeof arguments !== "undefined") ? arguments : [];
var outPsd = String(a[0]), bgName = String(a[1]), hideList = String(a[2] || "").split("|");
var feather = Number(a[3] || 0);
var files = []; for (var i = 4; i < a.length; i++) files.push(String(a[i]));
if (files.length < 2) throw new Error("Need at least two PSDs");
app.preferences.rulerUnits = Units.PIXELS;
function find(n, set) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
  if (l.name == n) return l; if (l.typename == "LayerSet") { var r = find(n, l); if (r) return r; } } return null; }
function findAll(n, set, list) { for (var i = 0; i < set.layers.length; i++) { var l = set.layers[i];
  if (l.name == n) list.push(l); if (l.typename == "LayerSet") findAll(n, l, list); } return list; }
function box(l) { var b = l.bounds; var x1 = b[0].as("px"), y1 = b[1].as("px"), x2 = b[2].as("px"), y2 = b[3].as("px");
  return { x1: x1, y1: y1, x2: x2, y2: y2, w: x2 - x1, h: y2 - y1 }; }

// 1. Open each PSD, hide the reference layers, make a flat copy, show them again.
var items = [];
for (var f = 0; f < files.length; f++) {
  var doc = app.open(new File(files[f]));
  app.activeDocument = doc;
  var bg = find(bgName, doc);
  if (!bg) throw new Error("Background layer '" + bgName + "' not found in " + doc.name);
  var bb = box(bg), hidden = [];
  for (var h = 0; h < hideList.length; h++) { if (!hideList[h]) continue;
    var found = findAll(hideList[h], doc, []);
    for (var k = 0; k < found.length; k++) if (found[k].visible) { found[k].visible = false; hidden.push(found[k]); } }
  var name = doc.name.replace(/\.[^.]*$/, "");
  var flat = doc.duplicate(name + "-flat", true);
  flat.flatten();
  app.activeDocument = doc;
  for (var r = 0; r < hidden.length; r++) hidden[r].visible = true;
  items.push({ name: name, W: doc.width.as("px"), H: doc.height.as("px"), bb: bb, flat: flat });
}

// 2. Scale and position of each PSD in the base PSD's pixels.
var base = items[0], warn = [];
var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
for (var n = 0; n < items.length; n++) {
  var it = items[n];
  it.s = base.bb.w / it.bb.w;
  if (Math.abs(base.bb.h / it.bb.h - it.s) / it.s > 0.02) warn.push(it.name + ": background width and height ratios differ (not the same photo?)");
  it.x1 = base.bb.x1 + (0 - it.bb.x1) * it.s;
  it.y1 = base.bb.y1 + (0 - it.bb.y1) * it.s;
  it.x2 = it.x1 + it.W * it.s; it.y2 = it.y1 + it.H * it.s;
  minX = Math.min(minX, it.x1); minY = Math.min(minY, it.y1); maxX = Math.max(maxX, it.x2); maxY = Math.max(maxY, it.y2);
}
var cw = Math.ceil(maxX - minX), ch = Math.ceil(maxY - minY);

// 3. Combined canvas, grey, then place the PSDs (base first = bottom).
var comb = app.documents.add(UnitValue(cw, "px"), UnitValue(ch, "px"), 72, "combined", NewDocumentMode.RGB, DocumentFill.WHITE);
var grey = new SolidColor(); grey.rgb.hexValue = "808080";
comb.selection.selectAll(); comb.selection.fill(grey); comb.selection.deselect();
function s(id) { return stringIDToTypeID(id); }
var out = [];
for (var m = 0; m < items.length; m++) {
  var p = items[m];
  app.activeDocument = p.flat;
  var dup = p.flat.activeLayer.duplicate(comb, ElementPlacement.PLACEATBEGINNING);
  app.activeDocument = comb;
  comb.activeLayer = dup;
  dup.name = p.name;
  if (Math.abs(p.s - 1) > 0.0005) dup.resize(p.s * 100, p.s * 100, AnchorPosition.TOPLEFT);
  var db = box(dup);
  dup.translate(UnitValue(p.x1 - minX - db.x1, "px"), UnitValue(p.y1 - minY - db.y1, "px"));
  p.rx1 = Math.round(p.x1 - minX); p.ry1 = Math.round(p.y1 - minY); p.rx2 = Math.round(p.x2 - minX); p.ry2 = Math.round(p.y2 - minY);
  if (m > 0 && feather > 0) { // feathered edge so it blends into what is underneath
    comb.selection.select([[p.rx1, p.ry1], [p.rx2, p.ry1], [p.rx2, p.ry2], [p.rx1, p.ry2]]);
    comb.selection.contract(UnitValue(feather, "px"));
    comb.selection.feather(UnitValue(feather, "px"));
    var d = new ActionDescriptor();
    d.putClass(charIDToTypeID("Nw  "), charIDToTypeID("Chnl"));
    var ref = new ActionReference();
    ref.putEnumerated(charIDToTypeID("Chnl"), charIDToTypeID("Chnl"), charIDToTypeID("Msk "));
    d.putReference(charIDToTypeID("At  "), ref);
    d.putEnumerated(charIDToTypeID("Usng"), charIDToTypeID("UsrM"), charIDToTypeID("RvlS"));
    executeAction(charIDToTypeID("Mk  "), d, DialogModes.NO);
    comb.selection.deselect();
  }
  out.push(p.name + "=" + p.rx1 + "," + p.ry1 + "," + p.rx2 + "," + p.ry2 + ",scale " + (Math.round(p.s * 1000) / 1000));
}
for (var c = 0; c < items.length; c++) items[c].flat.close(SaveOptions.DONOTSAVECHANGES);
app.activeDocument = comb;
comb.saveAs(new File(outPsd), new PhotoshopSaveOptions(), true);
"canvas=" + cw + "x" + ch + "; " + out.join("; ") + (warn.length ? "; WARNING: " + warn.join(" / ") : "");
```

## scripts/outlines.jsx
```javascript
// Draw a coloured box and label for each PSD on a copy of the active (combined) document. Check picture only.
// arguments: [outPath, label1, hex1, x1, y1, x2, y2, label2, hex2, x1, y1, x2, y2, ...]
var a = (typeof arguments !== "undefined") ? arguments : [];
var outPath = String(a[0]);
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
var W = doc.width.as("px"), H = doc.height.as("px");
var t = Math.max(4, Math.round(Math.min(W, H) / 500)), fs = Math.max(28, Math.round(Math.min(W, H) / 70));
var dup = doc.duplicate("outlines", true);
app.activeDocument = dup;
dup.flatten();
for (var i = 1; i + 5 < a.length; i += 6) {
  var col = new SolidColor(); col.rgb.hexValue = String(a[i + 1]);
  var x1 = Number(a[i + 2]), y1 = Number(a[i + 3]), x2 = Number(a[i + 4]), y2 = Number(a[i + 5]);
  dup.selection.select([[x1, y1], [x2, y1], [x2, y2], [x1, y2]]);
  dup.selection.stroke(col, t, StrokeLocation.INSIDE, ColorBlendMode.NORMAL, 100, false);
  dup.selection.deselect();
  var tl = dup.artLayers.add();
  tl.kind = LayerKind.TEXT;
  tl.textItem.contents = String(a[i]);
  tl.textItem.size = UnitValue(fs, "px");
  tl.textItem.color = col;
  tl.textItem.position = [UnitValue(x1 + t + 12, "px"), UnitValue(y1 + t + fs + 8, "px")];
}
dup.flatten();
if (/\.png$/i.test(outPath)) dup.saveAs(new File(outPath), new PNGSaveOptions(), true);
else { var jo = new JPEGSaveOptions(); jo.quality = 10; dup.saveAs(new File(outPath), jo, true); }
dup.close(SaveOptions.DONOTSAVECHANGES);
app.activeDocument = doc;
"saved " + outPath;
```

## scripts/fill-gaps.jsx
```javascript
// Grow the canvas (optional), then Generative Fill every area no layer covers.
// arguments: [left, top, right, bottom, overlap, prompt]   (all px; overlap = how far the fill goes into the photo, default 10)
var a = (typeof arguments !== "undefined") ? arguments : [];
var L = Number(a[0] || 0), T = Number(a[1] || 0), R = Number(a[2] || 0), B = Number(a[3] || 0);
var o = a.length > 4 && String(a[4]) !== "" ? Number(a[4]) : 10;
var promptText = a.length > 5 ? String(a[5]) : "";
var doc = app.activeDocument;
app.preferences.rulerUnits = Units.PIXELS;
var W = doc.width.as("px"), H = doc.height.as("px");
if (L || T || R || B) {
  doc.resizeCanvas(UnitValue(W + L, "px"), UnitValue(H + T, "px"), AnchorPosition.BOTTOMRIGHT);
  doc.resizeCanvas(UnitValue(W + L + R, "px"), UnitValue(H + T + B, "px"), AnchorPosition.TOPLEFT);
  W = W + L + R; H = H + T + B;
}
// Everything minus each visible layer's box (shrunk by the overlap) = the gaps.
doc.selection.select([[0, 0], [W, 0], [W, H], [0, H]]);
var count = 0;
for (var i = 0; i < doc.layers.length; i++) {
  var l = doc.layers[i];
  if (!l.visible || l.typename == "LayerSet") continue;
  var b = l.bounds, x1 = b[0].as("px") + o, y1 = b[1].as("px") + o, x2 = b[2].as("px") - o, y2 = b[3].as("px") - o;
  if (x2 <= x1 || y2 <= y1) continue;
  doc.selection.select([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], SelectionType.DIMINISH);
  count++;
}
try { doc.selection.bounds; } catch (e) { throw new Error("No gaps to fill: the layers already cover the canvas"); }
function s(id) { return stringIDToTypeID(id); }
var desc = new ActionDescriptor();
var ref = new ActionReference();
ref.putEnumerated(s("document"), s("ordinal"), s("targetEnum"));
desc.putReference(s("null"), ref);
desc.putString(s("prompt"), promptText);
desc.putString(s("serviceID"), "clio");
desc.putEnumerated(s("workflow"), s("genWorkflow"), s("in_painting"));
var clio = new ActionDescriptor();
clio.putString(s("gi_PROMPT"), promptText);
clio.putString(s("gi_MODE"), "ginp");
clio.putInteger(s("gi_SEED"), -1);
clio.putInteger(s("gi_NUM_STEPS"), -1);
clio.putInteger(s("gi_GUIDANCE"), 6);
clio.putInteger(s("gi_SIMILARITY"), 0);
clio.putBoolean(s("gi_CROP"), false);
clio.putBoolean(s("gi_DILATE"), false);
clio.putInteger(s("gi_CONTENT_PRESERVE"), 0);
clio.putBoolean(s("gi_ENABLE_PROMPT_FILTER"), true);
var opts = new ActionDescriptor();
opts.putObject(s("clio"), s("clio"), clio);
desc.putObject(s("serviceOptionsList"), s("target"), opts);
executeAction(s("syntheticFill"), desc, DialogModes.NO);
"filled gaps around " + count + " layers; canvas=" + W + "x" + H;
```

---

# If a script fails
- "No selection" → make a selection first.
- Error about a command or descriptor in genfill/extend/shadow → this Photoshop version may use different settings. Ask the user to install Adobe's **ScriptingListener** plug-in, do the action once by hand, then open `ScriptingListenerJS.log` on the Desktop. Copy the matching block into the script and keep using that version.
- Generative Fill blocked or empty → the prompt may be flagged by Adobe's content rules, or generative credits ran out. Tell the user which it looks like.
