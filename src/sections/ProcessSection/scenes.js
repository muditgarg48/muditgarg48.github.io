// ASCII scenes for the shipping label (design.md §18.3), one per process step, keyed by the step's `icon` in
// freelance_process_data. Each scene is two frames the label flips between (one under reduced motion).
// Plain ASCII only, so every frame keeps its width in any mono font. A frame never ends in `\`: it would escape the closing backtick.

const box = String.raw`
     .------------.
    /            /|
   +------------+ |
   |            | |
   |            | +
   |            |/
   +------------+`;

export const SCENES = {
    // Before the first step: an empty box, nothing packed yet
    waiting: [box],

    chat: [
        String.raw`
 .----------------.
( hi! I've an idea )
 '-.--------------'
  /
       .-------------.
      (      ...      )
       '----------.--'
                   \ `,
        String.raw`
 .----------------.
( hi! I've an idea )
 '-.--------------'
  /
       .-------------.
      ( tell me more! )
       '----------.--'
                   \ `,
    ],

    advice: [
        String.raw`

       \  |  /
        .---.
    -- /     \ --
       \     /
        |===|
        |===|
         '-'`,
        String.raw`
     \    |    /
       \  |  /
        .---.
  ---  /     \  ---
       \     /
        |===|
        |===|
         '-'`,
    ],

    scope: [
        String.raw`
    .---[____]---.
    |            |
    | [x] what   |
    | [x] when   |
    | [x] cost   |
    | [ ] deal   |
    '------------'`,
        String.raw`
    .---[____]---.
    |            |
    | [x] what   |
    | [x] when   |
    | [x] cost   |
    | [x] deal   |
    '------------'`,
    ],

    build: [
        String.raw`
            [#]

    |            |
    |       [#]  |
    |    [#][#]  |
    |[#][#][#][#]|
    '------------'`,
        String.raw`

            [#]
    |            |
    |       [#]  |
    |    [#][#]  |
    |[#][#][#][#]|
    '------------'`,
    ],

    review: [
        String.raw`
          .--.
         / ?? \
         \    /
          '--'\
               \\
    .------------.
    |[#][#][#][#]|
    '------------'`,
        String.raw`
          .--.
         / ok \
         \    /
          '--'\
               \\
    .------------.
    |[#][#][#][#]|
    '------------'`,
    ],

    // Packed, taped, confetti
    deliver: [
        String.raw`
   *      .      +
     .------------.
    /     ||     /|
   +------------+ |
   |     ||     | |
   |     ||     | +
   |     ||     |/
   +------------+`,
        String.raw`
     +      *     .
     .------------.
    /     ||     /|
   +------------+ |
   |     ||     | |
   |     ||     | +
   |     ||     |/
   +------------+`,
    ],
};

// Strip the leading newline each template starts with
for (const frames of Object.values(SCENES)) {
    frames.forEach((frame, i) => { frames[i] = frame.replace(/^\n/, ''); });
}
