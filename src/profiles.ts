import { prepareCall } from './calls'
import { Leaf, MapPin, Waves, Footprints, createElement } from 'lucide'

export const profiles = {
  turtle: {
    common: 'Yellow-spotted river turtle', scientific: 'Podocnemis unifilis',
    status: 'Vulnerable', diet: 'Fruits, seeds and water plants.',
    behavior: 'Females dig nests in sandy banks to lay their eggs.',
    habitat: 'Rivers, lakes and flooded forests.',
    range: 'The Amazon and Orinoco river basins in South America.',
    hello: 'See those yellow spots? Look closely at my head. When I get a fright, I can make it disappear!',
    facts: [
      'I bend my neck sideways and tuck my head under the edge of my shell.',
      'Imagine swimming between trees! Flooded forests are one of my homes.',
      'My menu includes fruit, seeds and plants that grow in the water.',
      'My wild relatives live in two huge river basins in South America, the Amazon and the Orinoco.',
      'A mother turtle digs a nest in a sandy bank to lay her eggs.',
    ],
    question: 'How do I hide my head?',
    answers: ['Straight back', 'Sideways', 'Under a leaf'],
    correct: 1,
    explanation: 'My neck folds to the side instead of going straight back.',
    hint: 'Imagine resting your chin on one shoulder.',
    care: 'Watch from a distance on sandy riverbanks. There may be turtle eggs under your feet.',
    account: 'Podocnemis_unifilis',
  },
  otter: {
    common: 'Asian small-clawed otter', scientific: 'Aonyx cinereus',
    status: 'Vulnerable', diet: 'Crabs, snails and small fish.',
    behavior: 'Family groups hunt and play together.',
    habitat: 'Shallow streams, marshes and mangroves.',
    range: 'South and Southeast Asia, from India to Indonesia.',
    hello: 'Come hunting with me! The water is muddy and a crab is hiding under a rock. How will I find it?',
    facts: [
      'My claws are so short that I can feel around with my fingertips, even in muddy water.',
      'My family plays together. We go hunting together, too!',
      'Mangroves and marshes are two of the places I call home.',
      'What do a crab and a snail have in common? They’re both on my menu!',
      'My wild relatives live in parts of South and Southeast Asia, from India to Indonesia.',
    ],
    question: 'What helps me feel for crabs?',
    answers: ['My tail', 'My ears', 'My paws'],
    correct: 2,
    explanation: 'My sensitive fingertips can find prey even when the water is muddy.',
    hint: 'Think about the part of your body you use to pick up a pebble.',
    care: 'Pick up litter with a grown-up before it washes into streams where otters hunt.',
    account: 'Amblonyx_cinereus',
  },
  kingfisher: {
    common: 'Common kingfisher', scientific: 'Alcedo atthis',
    status: 'Least Concern', diet: 'Mostly small fish, plus aquatic insects.',
    behavior: 'It watches from a perch and dives headfirst to catch fish.',
    habitat: 'Streams, ponds and rivers with clear water.',
    range: 'Across much of Europe and Asia and parts of North Africa.',
    hello: 'See me sitting still above the water? I’m watching for a tiny flash of silver. Then… splash!',
    facts: [
      'My nest is at the end of a tunnel. A pair of kingfishers digs it into a riverbank.',
      'I dive headfirst from my perch to catch fish just below the surface.',
      'Fish are my favorite meal, but I also eat insects that live in the water.',
      'Look for me by clear water. A pond, a stream or a river can be my fishing spot.',
      'My wild relatives live across much of Europe and Asia and in parts of North Africa.',
    ],
    question: 'Where would you find my nest?',
    answers: ['A bank tunnel', 'A lily pad', 'A treetop'],
    correct: 0,
    explanation: 'My chicks grow up in a little room at the far end of the tunnel.',
    hint: 'Look for a little round hole in the steep side of the river.',
    care: 'Keep your distance from holes in riverbanks so nesting birds can come and go safely.',
    account: 'Alcedo_atthis',
  },
}

export const profile = document.querySelector<HTMLDialogElement>('#profile')!

const lastFact = new Map<keyof typeof profiles, number>()
const field = (id: string) => profile.querySelector<HTMLElement>('#' + id)!
profile.querySelector<HTMLButtonElement>('.close-card')!.onclick = () => profile.close()

export function showProfile(animal: { id: keyof typeof profiles, name: string, frame: number }) {
  const info = profiles[animal.id]
  field('animal-name').textContent = animal.name
  field('common').textContent = info.common
  field('scientific').textContent = info.scientific
  field('hello').textContent = info.hello
  field('care-tip').textContent = info.care
  field('conservation').textContent = 'IUCN · ' + info.status
  const portrait = profile.querySelector<HTMLElement>('.portrait')!
  portrait.style.backgroundPositionY = Math.floor(animal.frame / 3) * -96 + 'px'

  const [previous, next] = profile.querySelectorAll<HTMLButtonElement>('.browse button')
  function browse(index: number) {
    const count = info.facts.length
    const focused = document.activeElement
    previous.disabled = index === 0
    next.disabled = index === count - 1
    if (focused === previous && previous.disabled) next.focus({ preventScroll: true })
    if (focused === next && next.disabled) previous.focus({ preventScroll: true })
    lastFact.set(animal.id, index)
    field('fact').textContent = info.facts[index]
    field('counter').textContent = (index + 1) + ' of ' + count
  }
  let current = ((lastFact.get(animal.id) ?? -1) + 1) % info.facts.length
  previous.onclick = () => browse(--current)
  next.onclick = () => browse(++current)
  profile.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft') previous.click()
    if (event.key === 'ArrowRight') next.click()
  }
  browse(current)

  field('question').textContent = info.question
  const feedback = field('feedback')
  feedback.textContent = ''
  const answers = field('answers')
  answers.replaceChildren()
  info.answers.forEach((answer, index) => {
    const button = document.createElement('button')
    button.textContent = answer
    button.onclick = () => {
      const correct = index === info.correct
      for (const choice of answers.children) choice.removeAttribute('data-result')
      button.dataset.result = correct ? 'correct' : 'hint'
      answers.querySelectorAll('.confetti').forEach(bit => bit.remove())
      if (correct) celebrate(button)
      feedback.textContent = correct ? 'You got it! ' + info.explanation : 'Try again! ' + info.hint
    }
    answers.append(button)
  })

  profile.querySelector('details')!.open = false
  field('wild').replaceChildren()
  for (const [icon, label, value] of [
    [Leaf, 'Diet', info.diet], [Footprints, 'Behavior', info.behavior],
    [Waves, 'Habitat', info.habitat], [MapPin, 'Range', info.range],
  ] as const) {
    const row = document.createElement('p')
    const heading = document.createElement('b')
    heading.textContent = label
    row.append(createElement(icon), heading, value)
    field('wild').append(row)
  }
  const [account, assessment] = profile.querySelectorAll<HTMLAnchorElement>('footer a')
  account.href = 'https://animaldiversity.org/accounts/' + info.account + '/'
  assessment.href = 'https://www.iucnredlist.org/search?query=' + encodeURIComponent(info.scientific) + '&searchType=species'
  prepareCall(info.scientific)
  profile.showModal()
  profile.scrollTop = 0
}

function celebrate(button: HTMLButtonElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const colors = ['#fa4c76', '#239fff', '#ffb217', '#7835ef', '#32cdad']
  for (let i = 0; i < 18; i++) {
    const bit = document.createElement('span')
    bit.className = 'confetti'
    bit.ariaHidden = 'true'
    bit.style.background = colors[i % colors.length]
    button.append(bit)
    const x = (i / 17 - 0.5) * 210
    const y = -50 - (i * 17 % 48)
    const burst = bit.animate([
      { transform: 'translate(0,0)', opacity: 1 },
      { transform: `translate(${x * 0.72}px, ${y}px) rotate(190deg)`, offset: 0.48, opacity: 1 },
      { transform: `translate(${x}px, 25px) rotate(440deg)`, opacity: 0 },
    ], { duration: 770, easing: 'ease-out' })
    burst.onfinish = burst.oncancel = () => bit.remove()
  }
}
