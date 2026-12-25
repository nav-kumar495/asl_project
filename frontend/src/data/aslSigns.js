// Exact 28 classes supported by models/best_model.pkl (A-Z + space + del)
// Includes clear hand-position instructions and finger-state descriptors for visual schematics.

// Finger state order: [thumb, index, middle, ring, pinky]
// Values: 'up' | 'curl' | 'side' | 'pinch' | 'down'
export const ASL_SIGNS = [
  { label: 'A', name: 'Letter A', category: 'letter', fingers: ['side', 'curl', 'curl', 'curl', 'curl'], cue: 'Closed fist with thumb resting upright against the side of the index finger.', example: 'APPLE' },
  { label: 'B', name: 'Letter B', category: 'letter', fingers: ['curl', 'up', 'up', 'up', 'up'], cue: 'Four fingers extended straight together; thumb folded across the palm.', example: 'BOOK' },
  { label: 'C', name: 'Letter C', category: 'letter', fingers: ['side', 'pinch', 'pinch', 'pinch', 'pinch'], cue: 'All fingers and thumb curved smoothly into a C-shape facing sideways.', example: 'CLEAR' },
  { label: 'D', name: 'Letter D', category: 'letter', fingers: ['pinch', 'up', 'pinch', 'curl', 'curl'], cue: 'Index finger points straight up; thumb touches middle, ring, and pinky tips.', example: 'DOOR' },
  { label: 'E', name: 'Letter E', category: 'letter', fingers: ['curl', 'curl', 'curl', 'curl', 'curl'], cue: 'All four fingers curled down toward the palm with thumb tucked underneath.', example: 'EASY' },
  { label: 'F', name: 'Letter F', category: 'letter', fingers: ['pinch', 'pinch', 'up', 'up', 'up'], cue: 'Thumb and index fingertip form a circle; middle, ring, and pinky extended.', example: 'FIND' },
  { label: 'G', name: 'Letter G', category: 'letter', fingers: ['side', 'side', 'curl', 'curl', 'curl'], cue: 'Index finger and thumb point sideways parallel to each other; other fingers curled.', example: 'GOOD' },
  { label: 'H', name: 'Letter H', category: 'letter', fingers: ['curl', 'side', 'side', 'curl', 'curl'], cue: 'Index and middle fingers extended together horizontally; thumb tucked.', example: 'HELLO' },
  { label: 'I', name: 'Letter I', category: 'letter', fingers: ['curl', 'curl', 'curl', 'curl', 'up'], cue: 'Pinky finger raised straight up; other fingers curled into a closed fist.', example: 'IDEA' },
  { label: 'J', name: 'Letter J', category: 'letter', fingers: ['curl', 'curl', 'curl', 'curl', 'side'], cue: 'Pinky extended in the static J-pose orientation trained in the dataset.', example: 'JOIN' },
  { label: 'K', name: 'Letter K', category: 'letter', fingers: ['side', 'up', 'up', 'curl', 'curl'], cue: 'Index and middle fingers form a V; thumb rests between them against middle finger.', example: 'KEEP' },
  { label: 'L', name: 'Letter L', category: 'letter', fingers: ['side', 'up', 'curl', 'curl', 'curl'], cue: 'Thumb and index finger extended at a 90-degree angle forming an L-shape.', example: 'LEARN' },
  { label: 'M', name: 'Letter M', category: 'letter', fingers: ['curl', 'curl', 'curl', 'curl', 'curl'], cue: 'Thumb tucked underneath the first three folded fingers (index, middle, ring).', example: 'MEET' },
  { label: 'N', name: 'Letter N', category: 'letter', fingers: ['curl', 'curl', 'curl', 'curl', 'curl'], cue: 'Thumb tucked underneath the first two folded fingers (index and middle).', example: 'NAME' },
  { label: 'O', name: 'Letter O', category: 'letter', fingers: ['pinch', 'pinch', 'pinch', 'pinch', 'pinch'], cue: 'All fingertips curve inward to meet the thumb tip, forming a closed oval.', example: 'OPEN' },
  { label: 'P', name: 'Letter P', category: 'letter', fingers: ['down', 'down', 'down', 'curl', 'curl'], cue: 'Downward-tilted K handshape with index pointing forward and middle pointing down.', example: 'PLEASE' },
  { label: 'Q', name: 'Letter Q', category: 'letter', fingers: ['down', 'down', 'curl', 'curl', 'curl'], cue: 'Downward-pointing G handshape with thumb and index finger angled down.', example: 'QUICK' },
  { label: 'R', name: 'Letter R', category: 'letter', fingers: ['curl', 'up', 'up', 'curl', 'curl'], cue: 'Index and middle fingers crossed tightly upright; ring and pinky folded.', example: 'READY' },
  { label: 'S', name: 'Letter S', category: 'letter', fingers: ['curl', 'curl', 'curl', 'curl', 'curl'], cue: 'Compact fist with thumb wrapped horizontally across the front of curled fingers.', example: 'SIGN' },
  { label: 'T', name: 'Letter T', category: 'letter', fingers: ['pinch', 'curl', 'curl', 'curl', 'curl'], cue: 'Closed fist with thumb tip peeking between the folded index and middle fingers.', example: 'THANK' },
  { label: 'U', name: 'Letter U', category: 'letter', fingers: ['curl', 'up', 'up', 'curl', 'curl'], cue: 'Index and middle fingers extended straight and held tightly together.', example: 'USER' },
  { label: 'V', name: 'Letter V', category: 'letter', fingers: ['curl', 'up', 'up', 'curl', 'curl'], cue: 'Index and middle fingers extended upright and separated into a V-shape.', example: 'VOICE' },
  { label: 'W', name: 'Letter W', category: 'letter', fingers: ['curl', 'up', 'up', 'up', 'curl'], cue: 'Index, middle, and ring fingers extended upright and spread apart.', example: 'WORLD' },
  { label: 'X', name: 'Letter X', category: 'letter', fingers: ['curl', 'pinch', 'curl', 'curl', 'curl'], cue: 'Index finger bent into a hook shape; remaining fingers closed in a fist.', example: 'TEXT' },
  { label: 'Y', name: 'Letter Y', category: 'letter', fingers: ['side', 'curl', 'curl', 'curl', 'up'], cue: 'Thumb and pinky extended outward; middle three fingers folded against palm.', example: 'YES' },
  { label: 'Z', name: 'Letter Z', category: 'letter', fingers: ['curl', 'up', 'curl', 'curl', 'curl'], cue: 'Index finger extended forward/upward in the static Z pose trained in the dataset.', example: 'ZONE' },
  { label: 'space', name: 'Space', category: 'control', fingers: ['side', 'up', 'up', 'up', 'up'], cue: 'Open flat palm gesture used to insert a word space into the output stream.', example: 'HELLO WORLD' },
  { label: 'del', name: 'Delete', category: 'control', fingers: ['side', 'side', 'curl', 'curl', 'curl'], cue: 'Trained delete control gesture that removes the most recent character.', example: 'Backspace' },
];

// Render a clean geometric 5-finger schematic SVG reflecting the finger states
export function renderHandSchematic(fingers) {
  const [thumb, index, middle, ring, pinky] = fingers;
  const barHeight = (state) => {
    if (state === 'up') return 36;
    if (state === 'pinch') return 24;
    if (state === 'side') return 26;
    if (state === 'down') return 18;
    return 12;
  };
  const barColor = (state) => {
    if (state === 'up') return '#178C83';
    if (state === 'side' || state === 'pinch') return '#17243A';
    return '#94A3B8';
  };

  const fHeights = [index, middle, ring, pinky].map(barHeight);
  const fColors = [index, middle, ring, pinky].map(barColor);
  const xs = [30, 44, 58, 72];

  const thumbExtended = thumb === 'side' || thumb === 'up';

  return `
    <svg viewBox="0 0 100 66" width="100" height="60" aria-hidden="true">
      <!-- Palm base -->
      <rect x="27" y="38" width="54" height="20" rx="7" fill="currentColor" opacity="0.12" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.2"/>
      <!-- Thumb -->
      <rect
        x="${thumbExtended ? 11 : 20}"
        y="${thumbExtended ? 37 : 41}"
        width="${thumbExtended ? 18 : 11}"
        height="8"
        rx="4"
        fill="${barColor(thumb)}"
      />
      <!-- Four fingers -->
      ${xs
        .map(
          (x, i) => `
          <rect
            x="${x}"
            y="${40 - fHeights[i]}"
            width="9"
            height="${fHeights[i]}"
            rx="4.5"
            fill="${fColors[i]}"
          />
        `
        )
        .join('')}
    </svg>
  `;
}
