// When you change a script file, set that script's `updated` date (YYYY-MM-DD): the page shows it
// under the download buttons.
// Add a new script by adding an entry here (it becomes a card on the Scripts tab) and
// putting its file in public/scripts/ and its card image in public/shots/.
// Defaults shared by both scripts. Size and the lowest JPG quality differ between the two scripts.
const sharedDefaults = [
  { label: 'File size target', value: '85 KB' },
  { label: '135 KB targets', value: '300x250, 300x600, 970x250, 120x600, 160x600' },
  {
    label: '85 KB targets',
    value: '300x50, 320x50, 320x100, 320x480 (also the default for any other size)',
  },
  { label: 'Target counts', value: 'All frames added up' },
  { label: 'Hide text, logo and CTA', value: 'Yes' },
  { label: 'Output', value: '"frames" folder next to the PSD' },
]

const withSizeAndQuality = (size, quality) => {
  const rows = [...sharedDefaults]
  rows.splice(1, 0, { label: 'Size', value: size })
  rows.splice(2, 0, { label: 'JPG quality', value: quality })
  return rows
}

export const scripts = [
  {
    id: 'frames-export',
    name: 'Export frames with Save for Web',
    app: 'Adobe Photoshop',
    thumb: 'shots/frames-thumb.jpg',
    files: ['export-frames-to-size-target.jsx'],
    updated: '2026-12-08',
    summary:
      'Turns one banner PSD that holds every frame on a single canvas into separate JPGs, saved at the highest quality that still fits your file-size limit.',
    purpose: [
      'For banner PSDs that keep every frame on one canvas, with transparent gaps between them. The script finds each frame, crops and scales it, then exports JPGs at the highest quality that still fits your file-size target.',
    ],
    needs: 'A Mac with Photoshop, and a PSD with transparent gaps between the frames.',
    video: {
      src: 'video/frames-export.mp4',
      poster: 'video/frames-export.jpg',
      note: 'An animated illustration of the four steps, not a screen recording. Click a step to jump to it.',
    },
    steps: [
      { text: 'Open the PSD in Photoshop.', at: 0 },
      {
        text: 'Choose File > Scripts > Browse... and pick export-frames-to-size-target.jsx.',
        at: 5,
      },
      { text: 'Check the output folder and size target in the dialog, then click Export.', at: 10 },
      { text: 'A message lists each file size, the JPG quality used and whether it fits.', at: 15 },
    ],
    settings: [
      ['Output folder', 'Where the JPGs go. Default: a "frames" folder next to the PSD.'],
      ['Default target (KB)', 'File-size target used when no per-size rule matches.'],
      ['Per-size targets', 'WxH=KB pairs, for example 300x250=135, 970x250=135.'],
      ['Target applies to', '"All frames added up" or "Each frame".'],
      ['Scale %', '50 turns 2x frames into 1x banner size. Use 100 to keep the PSD pixels.'],
      ['File name', 'Tokens: {doc} PSD name, {n} frame number, {size} banner size.'],
      [
        'Hide text, logo and CTA',
        'Exports the background only. A group named CTA or LOGO is hidden with everything inside it, unless it also holds the background image.',
      ],
      ['Do every open document', 'Off: only the active PSD. On: all open PSDs.'],
    ],
    exampleNote:
      'Illustrations, not captures from Photoshop. The sizes and layout are made-up examples that use the real dialog labels.',
    images: [
      {
        src: 'shots/frames-canvas.jpg',
        alt: 'A PSD with four frames on one canvas, cropped into four JPGs with a result line saying FITS',
        caption:
          'What it does: one canvas with four frames in, four JPGs out, sized to the target.',
        width: 1200,
        height: 585,
      },
      {
        src: 'shots/frames-dialog.jpg',
        alt: 'The Save for Web dialog with its default settings',
        caption: 'The settings dialog with its defaults.',
        width: 1000,
        height: 560,
      },
    ],
    batch: {
      intro:
        'The same script runs with no dialog from Terminal, which is handy for many PSDs at once.',
      code: `osascript -e 'tell application id "com.adobe.Photoshop" to do javascript file (POSIX file "/path/to/export-frames-to-size-target.jsx") with arguments {"/path/to/output", "85", "300x250=135, 970x250=135", "total", "yes", "50", "{doc}-f{n}-{size}", "yes"}'`,
      after:
        'Arguments, in order: output folder, default target KB, per-size targets, total or each, hide layers yes/no, scale %, file name template, every open document yes/no. macOS asks once to let Terminal control Photoshop.',
    },
    defaults: withSizeAndQuality(
      '50%: 2x frames export at 1x',
      'Starts at 100, lowers until it fits. Never below 30',
    ),
    defaultsNote: 'Change them in the dialog, or at the top of the .jsx file (CONFIG).',
    safety: 'Your PSD is never saved or changed.',
    trouble: [
      [
        'Result says OVER TARGET',
        'The frames are still too big at JPG quality 30, the lowest it goes. Shrink the frames or simplify the artwork.',
      ],
      [
        '"no frames found"',
        'There is no transparent gap between the frames, or the canvas has a solid Background layer.',
      ],
      [
        'A frame is blank',
        'The image layer’s name has one of the hide words as a whole word (\u201ccta\u201d matches \u201cCTA\u201d but not \u201cRectangle\u201d). Remove that word from "Also hide layers named like".',
      ],
      [
        'Logo or button still visible',
        'Its layer name has no hide word. Add a word from its name to the list.',
      ],
      ['Wrong frame count', 'A gap is narrower than 10 px, or something faint spans the gap.'],
      ['Permission error from Terminal', 'Allow Terminal under Automation > Adobe Photoshop.'],
    ],
  },
  {
    id: 'frames-export-as',
    name: 'Export frames with Export As',
    app: 'Adobe Photoshop',
    thumb: 'shots/export-as-terminal.jpg',
    files: ['export-frames-export-as.mjs', 'export-as-helper.jsx'],
    updated: '2026-12-08',
    filesNote: 'Download both and keep them in the same folder.',
    summary:
      'The same frame export, run from Terminal, using Photoshop\u2019s Export As instead of Save for Web.',
    purpose: [
      'The same job as \u201cExport frames with Save for Web\u201d: it finds the frames on one PSD canvas, crops and scales them, and exports JPGs at the highest quality that fits your file-size target. The difference is that it uses Export As. Photoshop can only do one Export As per script run, so a small Node program asks for one export at a time, measures each file and picks the next quality.',
    ],
    needs: 'A Mac with Photoshop, Node 18 or newer, and both files in the same folder.',
    video: {
      src: 'video/frames-export-as.mp4',
      poster: 'video/frames-export-as.jpg',
      note: 'An animated illustration of the four steps, not a screen recording. Click a step to jump to it.',
    },
    steps: [
      { text: 'Download both files and keep them in the same folder.', at: 0 },
      { text: 'Open the PSD in Photoshop and keep Photoshop in front.', at: 5 },
      { text: 'In Terminal, go to that folder and run: node export-frames-export-as.mjs', at: 10 },
      {
        text: 'Wait about 30 to 40 seconds. It prints each file size, the JPG quality used and whether it fits. Green lines are Export As. A highlighted FALLBACK tag means it switched to Save for Web.',
        at: 15,
      },
    ],
    settingsTitle: 'All options',
    settings: [
      ['--out', 'Where the JPGs go. Default: a "frames" folder next to the PSD.'],
      ['--kb', 'File-size target used when no per-size rule matches. Default 85.'],
      [
        '--rules',
        'WxH=KB pairs, for example "300x250=135, 970x250=135". Also matches at other scales: a 600x1200 export at 100 uses the 300x600 rule.',
      ],
      ['--mode', '"total" (all frames added up) or "each" (every frame).'],
      [
        '--scale',
        'Default 100 keeps the PSD pixels. Use 50 to turn 2x frames into 1x banner size.',
      ],
      [
        '--hide',
        '"yes" exports the background only. Hides text, plus layers and groups named like --keywords (whole words only). A group such as CTA is hidden with everything inside it, unless it also holds the background image.',
      ],
      ['--name', 'File name. Tokens: {doc}, {n}, {size}.'],
      [
        '--minQuality',
        'Lowest JPG quality it will use. Never below 1. Default 1 (smallest files).',
      ],
      ['--srgb', '"yes" converts to sRGB when exporting.'],
      [
        '--smooth',
        '"yes" (default): when the frames are still too big at quality 1, add the lightest blur to all frames, evenly, using Save for Web. "no" turns this off.',
      ],
      ['--maxBlur', 'The most blur smoothing may add, 0 to 2. Default 2.'],
      ['--doc, --all', 'Export a specific open PSD by name, or every open PSD.'],
    ],
    exampleNote: 'Illustrations, not real captures. The numbers are made-up examples.',
    images: [
      {
        src: 'shots/export-as-terminal.jpg',
        alt: 'A Terminal window running the script and printing a result line that ends in FITS',
        caption: 'Running it in Terminal.',
        width: 1000,
        height: 625,
      },
      {
        src: 'shots/export-as-loop.jpg',
        alt: 'Four steps: ask for one export, wait for the file, measure it, check if it fits, then repeat',
        caption: 'How it picks the quality.',
        width: 1000,
        height: 400,
      },
    ],
    commandsTitle: 'Copy a command',
    commandsNote:
      'Run these from the folder that holds the two files. Add --out ~/Desktop/frames to choose where the JPGs go.',
    commands: [
      {
        label: 'Default settings, written out as flags',
        code: `node export-frames-export-as.mjs --kb 85 --rules "300x250=135, 300x600=135, 970x250=135, 120x600=135, 160x600=135, 300x50=85, 320x50=85, 320x100=85, 320x480=85" --mode total --scale 100 --hide yes --keywords "logo, device_mark, shim, cta, button" --name "{doc}-f{n}-{size}" --minQuality 1 --srgb yes`,
      },
      {
        label: 'Run with the defaults (the same thing, shorter)',
        code: 'node export-frames-export-as.mjs',
      },
      {
        label: 'Halve 2x frames to banner size',
        code: 'node export-frames-export-as.mjs --scale 50',
      },
      {
        label: 'A different file size target',
        code: 'node export-frames-export-as.mjs --kb 100',
      },
      {
        label: 'Every frame must fit its own target',
        code: 'node export-frames-export-as.mjs --mode each --kb 40',
      },
      {
        label: 'Keep text, logo and CTA in the export',
        code: 'node export-frames-export-as.mjs --hide no',
      },
      {
        label: 'Keep quality from dropping below 30',
        code: 'node export-frames-export-as.mjs --minQuality 30',
      },
      {
        label: 'Pick the output folder',
        code: 'node export-frames-export-as.mjs --out ~/Desktop/frames',
      },
      {
        label: 'One open PSD by name',
        code: 'node export-frames-export-as.mjs --doc "MyBanner.psd"',
      },
      {
        label: 'Never blur: stop at quality 1 even if it is over the target',
        code: 'node export-frames-export-as.mjs --smooth no',
      },
      {
        label: 'Every open PSD',
        code: 'node export-frames-export-as.mjs --all',
      },
    ],
    defaults: withSizeAndQuality(
      '100%: the PSD pixels are kept',
      'Starts at 100, lowers until it fits, down to 1. If still too big, adds the lightest even blur. The pixel size is never changed',
    ),
    defaultsNote:
      'Change them with options such as --kb, --scale and --minQuality, or at the top of the .mjs file (DEFAULTS).',
    safety:
      'Your PSD is left alone. It makes temporary documents named __ef and closes them afterwards. Do not click around in Photoshop while it runs.',
    trouble: [
      [
        'Permission error',
        'Allow Terminal under System Settings > Privacy & Security > Automation > Adobe Photoshop.',
      ],
      [
        '"no frames found"',
        'There is no transparent gap between the frames, or the canvas has a solid Background layer.',
      ],
      [
        'Result says OVER TARGET',
        'Even the most blur allowed (--maxBlur) is too big, or you used --smooth no. Raise --maxBlur, use --scale to shrink the frames, or simplify the artwork.',
      ],
      [
        'It is slow',
        'Every try is a separate Photoshop call, so a 4-frame PSD takes about 30 to 40 seconds.',
      ],
      [
        'Best quality sits a bit below the target',
        'File size does not rise smoothly with quality, so the best quality that fits can be a little under the target.',
      ],
    ],
  },
]
