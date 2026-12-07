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
      ['Hide text, logo and CTA', 'Exports the background only.'],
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
        'Arguments, in order: output folder, default target KB, per-size targets, total or each, hide layers yes/no, scale %, file name template, every open document yes/no. macOS asks once to let Terminal control Photoshop.',
    },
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
