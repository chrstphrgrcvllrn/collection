// Add a new Markdown file by adding an entry here (it shows on the Markdown tab).
// `file` is the name in public/markdown/; `updated` is set by hand when the file changes.
export const markdowns = [
  {
    id: 'photoshop-tasks',
    name: 'Photoshop tasks for Claude Code',
    app: 'Adobe Photoshop',
    file: 'photoshop-tasks.md',
    saveAs: 'CLAUDE.md',
    updated: '2026-12-16',
    thumb: 'shots/markdown-tasks.jpg',
    summary:
      'Drop it in a folder of PSDs and Claude Code turns into a Photoshop assistant: it asks what you want, runs the tasks, exports the background and a comparison image, and writes a report.',
    purpose: [
      'Claude Code reads a file called CLAUDE.md whenever you open it in a folder. This file tells it how to drive Photoshop on your Mac: a task menu, the scripts for each task, how to export, compress and check the results.',
      'You answer a few multiple-choice questions and Claude does the rest. The final result is the background image (logo, CTA, headline, legal and guides hidden) and a before and after comparison.',
    ],
    needs:
      'You need a Mac with Photoshop, Claude Code, and a folder with your PSD files. Generative Fill needs Adobe generative credits.',
    setup: [
      'Download the file with the button above and put it in the folder with your PSDs.',
      'Rename it to CLAUDE.md. Claude Code only reads that exact name.',
      'Open Photoshop and open one of the PSDs.',
      'Allow Claude Code to control Photoshop: System Settings > Privacy & Security > Automation > Adobe Photoshop, then switch on your terminal or editor.',
      'Open Claude Code in that folder and type: menu',
      'Tick the tasks you want and which PSDs. Claude asks what it still needs, then starts.',
      'Open the progress page to watch the steps, or just wait for the report.',
    ],
    tasks: [
      [
        'Replace with high-res image',
        'Swaps a blurry image for a sharp one in the same position and size.',
      ],
      ['Extend image', 'Adds pixels on any side and fills them with Generative Fill.'],
      ['Generative Fill', 'Fills a selected area, with or without a prompt.'],
      ['Move image to a guide', 'Lines an edge or the centre of the image up with a guide.'],
      ['Move to a guide + extend', 'Same, then fills any empty strip the move left at the edges.'],
      ['Add shadow or overlay', 'A drop shadow, or a colour overlay with a blend mode.'],
      [
        'Combine PSDs of different sizes',
        'Joins several sizes of one scene into one big background.',
      ],
    ],
    flow: [
      [
        '0 Prepare',
        'Pick PSDs, confirm which layers are logo, CTA, headline, legal and the car, save a before picture.',
      ],
      [
        '1 Tasks',
        'Runs your tasks in a fixed order: Replace, Extend, Generative Fill, Move, Shadow or overlay.',
      ],
      ['2 Comparison', 'Before, after, and after with guides, side by side.'],
      ['3 Export', 'Background-only image, or every frame as a JPG that meets a size target.'],
      ['4 Compress', 'Brings files under your size limit. Originals are kept.'],
      ['5 Report', 'Checks pixel size, file size and what is visible, and writes a report.'],
    ],
    scenarios: [
      {
        title: 'Swap a blurry image for a high-res one',
        shots: [
          { src: 'shots/md-swap-1.svg', alt: 'Claude lists the layers. You pick the old one and how the new file fits.', width: 800, height: 500, caption: 'Claude lists the layers. You pick the old one and how the new file fits.' },
          { src: 'shots/md-swap-2.svg', alt: 'The new image goes above. The old one is hidden, not deleted.', width: 800, height: 500, caption: 'The new image goes above. The old one is hidden, not deleted.' },
          { src: 'shots/md-swap-3.svg', alt: 'Sharp image, same position and size.', width: 800, height: 500, caption: 'Sharp image, same position and size.', result: true },
        ],
        when: 'The PSD has a low-res photo and you have the sharp version.',
        say: 'menu',
        pick: 'Replace with high-res image, No layout or effects changes',
        happens: [
          'Claude lists the layers and asks which one is the old image, then which file to use and how it should fit (Fit, Fill, Match width or Match height).',
          'The new image is placed above the old one. The old one is hidden, not deleted.',
          'If the new image does not cover the old area, Claude offers to extend it with Generative Fill.',
        ],
      },
      {
        title: 'Move the image to a guide and fill the gap',
        shots: [
          { src: 'shots/md-guide-1.svg', alt: 'The move leaves an uncovered strip at the guide.', width: 800, height: 500, caption: 'The move leaves an uncovered strip at the guide.' },
          { src: 'shots/md-guide-2.svg', alt: 'Claude measures it and asks: extend, keep or move back.', width: 800, height: 500, caption: 'Claude measures it and asks: extend, keep or move back.' },
          { src: 'shots/md-guide-3.svg', alt: 'Canvas fully covered, product clear of logo and CTA.', width: 800, height: 500, caption: 'Canvas fully covered, product clear of logo and CTA.', result: true },
        ],
        when: 'The background must start at a guide, and moving it leaves an empty strip.',
        say: 'menu',
        pick: 'No image changes, Move to a guide + extend if needed',
        happens: [
          'Claude lists the guides in the PSD (or adds one at a position you give) and asks which edge should line up.',
          'It measures any uncovered area after the move. If there is some, you choose: extend, keep it, or move it back.',
          'It re-checks that the canvas is fully covered, and that the car is not touching the logo or CTA.',
        ],
      },
      {
        title: 'Add a shadow or a colour overlay',
        shots: [
          { src: 'shots/md-shadow-1.svg', alt: 'Claude asks for the shadow settings (defaults shown).', width: 800, height: 500, caption: 'Claude asks for the shadow settings (defaults shown).' },
          { src: 'shots/md-shadow-2.svg', alt: 'Before and after: a shadow sits under the product.', width: 800, height: 500, caption: 'Before and after: a shadow sits under the product.' },
          { src: 'shots/md-shadow-3.svg', alt: 'Darker bottom for text, plus the shadow.', width: 800, height: 500, caption: 'Darker bottom for text, plus the shadow.', result: true },
        ],
        when: 'You need a darker bottom for text, or a shadow under the car.',
        say: 'menu',
        pick: 'No image changes, Add shadow or overlay',
        happens: [
          'For a shadow Claude asks angle, distance, size and opacity (defaults 120, 20, 30, 50%).',
          'For an overlay it asks colour, blend mode and opacity. It adds a clipped layer above the image.',
          'A shadow replaces any effects already on that layer, so Claude warns you first.',
        ],
      },
      {
        title: 'Only export the frames to a size target',
        shots: [
          { src: 'shots/md-frames-1.svg', alt: 'You type the size rule for each group of sizes.', width: 800, height: 500, caption: 'You type the size rule for each group of sizes.' },
          { src: 'shots/md-frames-2.svg', alt: 'Claude shows PSD, size, limit and target to confirm.', width: 800, height: 500, caption: 'Claude shows PSD, size, limit and target to confirm.' },
          { src: 'shots/md-frames-3.svg', alt: 'Each frame exported as a 1x JPG under its target.', width: 800, height: 500, caption: 'Each frame exported as a 1x JPG under its target.', result: true },
        ],
        when: 'The PSDs are done and you just need Frame 1 to 4 as JPGs under a file size.',
        say: 'menu',
        pick: 'No image changes, No layout or effects changes, then All frames in the export question',
        happens: [
          'Claude finds the frames (layer comps or groups named Frame 1, F1, frame_01).',
          'You type the rule, for example: for 200kb ; target 135kb (300x250, 300x600, 970x250) for 150kb ; target 85kb',
          'It shows a table of PSD, size, limit and target to confirm, then exports 1x JPGs at the highest quality that fits. The rule is saved to size-rules.txt for next time.',
        ],
      },
      {
        title: 'Run the same job on several PSDs',
        shots: [
          { src: 'shots/md-batch-1.svg', alt: 'Pick All PSDs. Questions are asked once.', width: 800, height: 500, caption: 'Pick All PSDs. Questions are asked once.' },
          { src: 'shots/md-batch-2.svg', alt: 'Progress goes PSD by PSD. A failure can be skipped, retried or stopped.', width: 800, height: 500, caption: 'Progress goes PSD by PSD. A failure can be skipped, retried or stopped.' },
          { src: 'shots/md-batch-3.svg', alt: 'One report for the whole folder.', width: 800, height: 500, caption: 'One report for the whole folder.', result: true },
        ],
        when: 'A folder of sizes that all need the same treatment.',
        say: 'menu',
        pick: 'Your tasks, then All PSDs',
        happens: [
          'Claude asks every question once and applies the answers to all PSDs. Choose Different for each PSD if they need their own answers.',
          'It tries to match per-PSD files itself, for example car-728x90-hires.jpg for car-728x90.psd.',
          'If one PSD fails you can skip it, retry or stop. At the end you get one report, and one question about saving the PSDs.',
        ],
      },
      {
        title: 'Combine PSDs of different sizes into one background',
        shots: [
          { src: 'shots/md-combine-1.svg', alt: 'The same scene in four sizes.', width: 800, height: 500, caption: 'The same scene in four sizes.' },
          { src: 'shots/md-combine-2.svg', alt: 'Lined up, seams blended, grey corners filled.', width: 800, height: 500, caption: 'Lined up, seams blended, grey corners filled.' },
          { src: 'shots/md-combine-3.svg', alt: 'combine/final.jpg: one wide picture.', width: 800, height: 500, caption: 'combine/final.jpg: one wide picture.', result: true },
        ],
        when: 'The same scene exists as 16x9, 1x1, 4x5 and 9x16, and you want one wide picture with no seams.',
        say: 'menu',
        pick: 'Combine PSDs of different sizes',
        happens: [
          'You choose the PSDs, the base PSD, the shared background layer, and the reference layers to hide.',
          'Claude lines them up, blends the seams, fills the grey corners and saves each step plus final.jpg in a combine folder.',
          'The outlines picture is for checking only. This job is marked untested, so compare with your own example first.',
        ],
      },
      {
        title: 'Compress the final image to a size limit',
        shots: [
          { src: 'shots/md-compress-1.svg', alt: 'The export is too heavy. Pick a limit.', width: 800, height: 500, caption: 'The export is too heavy. Pick a limit.' },
          { src: 'shots/md-compress-2.svg', alt: 'Originals are copied to exports/originals first.', width: 800, height: 500, caption: 'Originals are copied to exports/originals first.' },
          { src: 'shots/md-compress-3.svg', alt: 'Before and after in the report.', width: 800, height: 500, caption: 'Before and after in the report.', result: true },
        ],
        when: 'The export is too heavy for the platform.',
        say: 'menu',
        pick: 'Any tasks, then answer the Compress question (500 KB, 200 KB, 1 MB or your own)',
        happens: [
          'JPGs are re-exported at a lower quality, never below 30 without asking. PNGs use pngquant or PNG-8.',
          'Originals are copied to exports/originals first.',
          'The report shows before and after, for example 1.8 MB to 480 KB (quality 52).',
        ],
      },
      {
        title: 'Skip the menu',
        shots: [
          { src: 'shots/md-skip-1.svg', alt: 'Type what you want in one sentence.', width: 800, height: 500, caption: 'Type what you want in one sentence.' },
          { src: 'shots/md-skip-2.svg', alt: 'Claude states the order and asks only what is missing.', width: 800, height: 500, caption: 'Claude states the order and asks only what is missing.' },
          { src: 'shots/md-skip-3.svg', alt: 'All three tasks applied in one go.', width: 800, height: 500, caption: 'All three tasks applied in one go.', result: true },
        ],
        when: 'You already know what you want.',
        say: 'Replace the image with hires.jpg, move it to the left guide and extend if needed, then add a shadow.',
        happens: [
          'Claude tells you the order it will use (Replace, Move + extend, Shadow) and goes straight to the questions it still needs.',
        ],
      },
      {
        title: 'A task fails, or the car touches the CTA',
        shots: [
          { src: 'shots/md-fail-1.svg', alt: 'A failed task: skip, retry or stop.', width: 800, height: 500, caption: 'A failed task: skip, retry or stop.' },
          { src: 'shots/md-fail-2.svg', alt: 'The product overlaps the CTA. Claude says by how many pixels.', width: 800, height: 500, caption: 'The product overlaps the CTA. Claude says by how many pixels.' },
          { src: 'shots/md-fail-3.svg', alt: 'Product moved clear of logo and CTA.', width: 800, height: 500, caption: 'Product moved clear of logo and CTA.', result: true },
        ],
        when: 'Something goes wrong half way.',
        say: 'menu',
        happens: [
          'If a task fails you choose: skip it and continue, try again, or stop here. It is noted on the progress page and in the report.',
          'If the car overlaps the logo, CTA, headline or legal, Claude says by how many pixels and asks: move the car, keep it, or stop.',
          'No selection, a descriptor error or blocked Generative Fill are explained at the end of the file.',
        ],
      },
    ],
    output: [
      [
        'comparisons/',
        'Before, after and comparison pictures, new files each time with the date and time.',
      ],
      ['exports/', 'The final background image, a check version with guides, and the logs.'],
      ['exports/frames/', 'Frame JPGs that met their size target.'],
      ['exports/originals/', 'Uncompressed copies, kept before compressing.'],
      [
        'exports/…-report.md',
        'The table of pixel size, file size, checks and status. Sizes use 1 KB = 1024 bytes.',
      ],
      ['combine/', 'Every step of a Combine PSDs job and the final.jpg.'],
    ],
    rules: [
      'Claude never clicks inside Photoshop. It runs scripts for every action.',
      'The logo, CTA, headline, legal and guides are reference only and are never in the final export.',
      'The PSD is not saved while working. At the end Claude asks whether to save all.',
      'For a smart object, Extend and Generative Fill open it, change it, then save and close it. Shadow and Move do not.',
    ],
    progress: 'https://chrstphrgrcvllrn.github.io/collection/progress/',
    trouble: [
      [
        'Claude says it cannot control Photoshop',
        'Allow your terminal or editor under System Settings > Privacy & Security > Automation > Adobe Photoshop.',
      ],
      [
        'Nothing happens when I say menu',
        'Check the file is named exactly CLAUDE.md and sits in the folder where you opened Claude Code.',
      ],
      [
        'Generative Fill says there is no selection',
        'Generative Fill needs a selection. Tell Claude which area to fill.',
      ],
      [
        'Generative Fill is blocked or empty',
        'The prompt may be flagged by Adobe, or your generative credits ran out.',
      ],
      [
        'A command or descriptor error',
        'Your Photoshop version may differ. Install Adobe ScriptingListener, do the action once by hand, and give Claude the log from the Desktop.',
      ],
    ],
    images: [
      {
        src: 'shots/markdown-tasks.jpg',
        alt: 'A task menu with some tasks ticked, an arrow, and the finished bottle background with a small blurry Before inset',
        width: 800,
        height: 500,
        caption: 'Tick the tasks, get the finished background.',
      },
    ],
    exampleNote: 'These pictures are drawn from the instructions in the file, using a placeholder product photo. They are illustrations, not real Photoshop screenshots.',
  },
]
