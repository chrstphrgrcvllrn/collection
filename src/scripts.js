// Add a new script by adding an entry here (it becomes a card on the Scripts tab) and
// putting its file in public/scripts/ and its card image in public/shots/.
export const scripts = [
  {
    id: 'frames-export',
    name: 'Export frames to a size target',
    app: 'Adobe Photoshop',
    thumb: 'shots/frames-thumb.jpg',
    file: 'export-frames-to-size-target.jsx',
    summary:
      'Turns one banner PSD that holds every frame on a single canvas into separate JPGs, saved at the highest quality that still fits your file-size limit.',
    purpose: [
      'Some banner PSDs keep all the frames on one canvas, side by side or stacked, with transparent gaps between them, usually at 2x. Exporting them by hand means measuring each frame, cropping, scaling and guessing a JPG quality until the file size is right.',
      'This script does that for you. It finds the frames, crops each one, scales it to banner size and exports JPGs. If the frames add up to more than your target, it searches for the best quality that fits. Every frame gets the same quality so they look consistent.',
    ],
    needs: [
      'A Mac with Adobe Photoshop (written for Photoshop 2027)',
      'PSDs where the frames are separated by transparent gaps (no solid Background layer)',
    ],
    steps: [
      'Open the PSD (or several PSDs) in Photoshop.',
      'Choose File > Scripts > Browse... and pick export-frames-to-size-target.jsx.',
      'In the dialog, check the output folder and the size target. The defaults suit 2x frames exported at 1x.',
      'Click Export. Photoshop works through each PSD, then shows a message with every file size, the JPG quality used and whether it fits.',
    ],
    tip: 'To have it in the File > Scripts menu, copy the .jsx into Photoshop’s Presets/Scripts folder and restart Photoshop.',
    settings: [
      ['Output folder', 'Where the JPGs go. Default: a "frames" folder next to the PSD.'],
      ['Default target (KB)', 'File-size target used when no per-size rule matches.'],
      [
        'Per-size targets',
        'WxH=KB pairs, comma separated, for example 300x250=135, 970x250=135. Matches the banner size after scaling.',
      ],
      [
        'Target applies to',
        '"All frames added up" (frames 1+2+3+4 must fit the target) or "Each frame".',
      ],
      ['Scale %', '50 turns 2x frames into 1x banner size. Use 100 to keep the PSD pixels.'],
      ['File name', 'Tokens: {doc} PSD name, {n} frame number, {size} banner size.'],
      [
        'Hide text, logo and CTA',
        'Exports the background only. Text layers are always hidden, plus layers whose name contains a word from "Also hide layers named like".',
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
        alt: 'The Export frames to a size target dialog with its default settings',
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
        'Arguments, in order: output folder, default target KB, per-size targets, total or each, hide layers yes/no, scale %, file name template, every open document yes/no. macOS asks once to let Terminal control Photoshop (System Settings > Privacy & Security > Automation).',
    },
    safety: 'The script never saves your PSD. Any layers it hides are shown again afterwards.',
    limit:
      'It never goes below JPG quality 30. If the frames are still too big, the result says OVER TARGET and keeps the quality 30 files. Then shrink the frames, simplify the artwork or lower the quality floor.',
    trouble: [
      [
        '"no frames found"',
        'There is no transparent gap between the frames, or the canvas has a solid Background layer.',
      ],
      [
        'A frame is blank',
        'The image layer’s name contains one of the hide words. Remove that word from "Also hide layers named like".',
      ],
      [
        'Logo or button still visible',
        'Its layer name has no hide word. Add a word from its name to the list.',
      ],
      ['Wrong frame count', 'A gap is narrower than 10 px, or something faint spans the gap.'],
      ['Permission error from Terminal', 'Allow Terminal under Automation > Adobe Photoshop.'],
    ],
  },
]
