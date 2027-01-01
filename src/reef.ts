import { trailHeight } from './trail'

// Trace the sand channel in the same 1100 × 367 reference space as Polar Coast.
export const reefPath = [
  [42,124], [82,135], [118,155], [140,184], [164,224], [190,245], [225,253],
  [261,250], [288,238], [315,212], [340,173], [365,136], [389,113], [415,101],
  [448,97], [481,103], [512,117], [544,145], [580,193], [608,226], [640,254],
  [673,275], [714,290], [750,291], [786,282], [815,262], [836,235], [855,190],
  [875,164], [907,139], [936,125], [963,122], [992,131], [1020,145], [1058,156],
].map(([x, y]) => [x * 4, y * 4])

export const reef = ([
  { id: 'clownfish', name: 'Zest', species: 'Ocellaris Clownfish', prompt: 'Wiggle along!', sheet: 'lagoon', frame: 0, x: 818, y: 358, size: 147, stop: 577 },
  { id: 'greenTurtle', name: 'Kelp', species: 'Green Sea Turtle', prompt: 'Flipper five!', sheet: 'lagoon', frame: 3, x: 1016, y: 787, size: 205, stop: 912 },
  { id: 'clam', name: 'Opal', species: 'Giant Clam', prompt: 'Peek inside!', sheet: 'coral', frame: 3, x: 1552, y: 798, size: 180, stop: 1396 },
  { id: 'seahorse', name: 'Curl', species: 'Yellow Seahorse', prompt: 'Tail twirl!', sheet: 'coral', frame: 0, x: 2020, y: 704, size: 131, stop: 2192 },
  { id: 'manta', name: 'Kite', species: 'Reef Manta Ray', prompt: 'Glide with me!', sheet: 'coral', frame: 6, x: 2800, y: 759, size: 228, stop: 2624 },
  { id: 'shrimp', name: 'Prism', species: 'Peacock Mantis Shrimp', prompt: 'Claw tap!', sheet: 'shallows', frame: 0, x: 3096, y: 973, size: 155, stop: 2992 },
  { id: 'wrasse', name: 'Bump', species: 'Humphead Wrasse', prompt: 'Pucker up!', sheet: 'shallows', frame: 3, x: 3696, y: 929, size: 200, stop: 3500 },
  { id: 'shark', name: 'Jet', species: 'Blacktip Reef Shark', prompt: 'Fin salute!', sheet: 'lagoon', frame: 6, x: 3976, y: 344, size: 221, stop: 4112 },
] as const).map(a => ({ ...a, underwater: true, approach: { x: a.stop, y: trailHeight(a.stop, reefPath) } }))
