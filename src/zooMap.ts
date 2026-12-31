import { reefPath } from './reef'
import { coastWidth, coastHeight, polarPath } from './polarPath'
import { overlooks } from './bridgePath'
import { savannaTrail } from './savanna'
import { trailHeight } from './trail'
import type { Point } from './bridgePath'
import { portraitSheet, type profiles } from './profiles'

// The illustrated guide compresses the river and straightens the bamboo path.
// Interpolate along the artwork, rather than scaling the two game cameras.
const river = [
  [135, 5, 85], [300, 13, 78], [410, 19, 76], [690, 27, 80],
  [950, 35, 74], [1130, 42, 74], [1310, 50, 69], [1605, 55, 68],
]
const pins = {
  clownfish: [17, 20], greenTurtle: [23, 46], clam: [35, 50], seahorse: [46, 43],
  manta: [61, 38], shrimp: [72, 63], wrasse: [84, 58], shark: [90, 19],
  penguin: [7, 46], petrel: [17, 21], orca: [26, 46], albatross: [39, 34],
  humpback: [46, 60], krill: [62, 61], toothfish: [80, 38], seal: [93, 76],
  fox: [13, 38], warthog: [14, 59], rhino: [50, 14],
  lion: [87, 38], secretary: [86, 59], hippo: [49, 40],
  giraffe: [19, 49], elephant: [51, 49], zebra: [83, 46],
  turtle: [19, 60], otter: [35, 58], kingfisher: [49, 51],
  sloth: [65, 32], frog: [76, 13], monkey: [88, 41],
  crocodile: [65, 55], toucan: [76, 80],
} as const
type Animal = { id: keyof typeof profiles, frame: number, name: string, species: string }

export const guide = document.querySelector<HTMLDialogElement>('#guide')!
const board = document.getElementById('park')!

function place(element: HTMLElement, x: number, y: number) {
  element.style.left = x + '%'
  element.style.top = y + '%'
}

export function addPin(animal: Animal, visit: () => void, habitat: 'river' | 'savanna' | 'waterhole' | 'polar' | 'reef' = 'river') {
  const button = document.createElement('button')
  button.dataset.habitat = habitat
  button.className = 'resident'
  button.textContent = animal.name
  button.ariaLabel = 'Walk to ' + animal.name + ' the ' + animal.species
  button.style.setProperty('--face', portraitSheet(animal.id))
  button.style.setProperty('--row', String(Math.floor(animal.frame / 3)))
  const [x, y] = pins[animal.id]
  place(button, x, y)
  button.onclick = () => {
    guide.close()
    visit()
  }
  board.append(button)
}

export function openGuide(riverX: number, bridge?: Point, savanna = false, coastal?: 'polar' | 'reef') {
  const polar = !!coastal
  board.classList.toggle('reef', coastal === 'reef')
  const loop = savanna && !!bridge
  board.classList.toggle('plains', savanna || polar)
  board.classList.toggle('coast', polar)
  board.classList.toggle('waterhole', loop)
  const link = document.getElementById('loop-link')!
  link.hidden = !savanna
  link.textContent = loop ? 'Visit Grasslands' : 'Waterhole Trail'
  if (loop) overlooks.forEach(({ x, y, name }, i) => {
    const pin = document.getElementById('spot-' + i)!
    pin.textContent = name
    place(pin, x / 15.36, y / 10.24 - (i === 0 ? 5 : 9))
  })
  board.querySelectorAll('button').forEach(button => {
    button.hidden = button.dataset.habitat !== (polar ? coastal : loop ? 'waterhole' : savanna ? 'savanna' : 'river')
  })
  const here = document.getElementById('here')!
  let x, y
  if (polar) {
    x = riverX / coastWidth * 100
    y = trailHeight(riverX, coastal === 'reef' ? reefPath : polarPath) / coastHeight * 100
  } else if (savanna && !loop) {
    x = riverX / 1672 * 100
    y = (trailHeight(riverX, savannaTrail) - 52.5) / 836 * 100
  } else if (bridge) {
    x = bridge.x
    y = bridge.y
  } else {
    const end = river.findIndex(([position], i) => i > 0 && (position >= riverX || i === river.length - 1))
    const [a, x1, y1] = river[end - 1]
    const [b, x2, y2] = river[end]
    const t = Math.min(1, Math.max(0, (riverX - a) / (b - a)))
    x = x1 + (x2 - x1) * t
    y = y1 + (y2 - y1) * t
  }
  place(here, x, y)
  document.getElementById('area')!.textContent = coastal === 'reef' ? 'Coral Reef' : polar ? 'Polar Coast' : loop ? 'Waterhole Trail' : savanna ? 'African Savanna' : bridge ? 'Twin Bridges' : 'Tropical River'
  guide.showModal()
  const view = board.parentElement!
  view.scrollLeft = board.clientWidth * x / 100 - view.clientWidth / 2
  if (loop) here.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
