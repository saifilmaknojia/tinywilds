import { prepareCall } from './calls'
import { Leaf, MapPin, Waves, Footprints, createElement } from 'lucide'

// Regional sketches in longitude/latitude, clipped to land. SVG view boxes
// use negative latitude for north. See README for sources and limitations.
export const profiles = {
  toucan: {
    viewBox: '-88 -13 65 56',
    region: 'M-58 4 L-50 1 -43 -3 -36 -8 -41 -18 -48 -24 -56 -28 -64 -24 -66 -15 -60 -8 Z',
    common: 'Toco toucan', scientific: 'Ramphastos toco',
    status: 'Least Concern', diet: 'Mostly fruit, plus insects and eggs.',
    behavior: 'Pairs nest in tree cavities.',
    habitat: 'Open woodlands, savannas and forest edges.',
    range: 'South America, including Brazil, Bolivia, Paraguay and northern Argentina.',
    hello: 'My bill looks heavy. How can I fly with it? Peek inside and you’d see lots of tiny air spaces!',
    facts: [
      'My bill helps me cool down. More blood flows through it when I need to lose heat.',
      'I can reach fruit on twigs too thin to hold my weight.',
      'Watch me toss a berry into the air and catch it at the back of my bill!',
      'Two toes point forward and two point backward. That helps me grip branches.',
      'My beak has a lightweight framework inside, a bit like a sponge.',
    ],
    question: 'Which part helps me let out extra heat?',
    answers: ['My tail', 'My bill', 'My claws'], correct: 1,
    explanation: 'Warm blood carries heat to my big bill, where it can escape into the air.',
    hint: 'Look for the biggest splash of orange.',
    care: 'Help birds find food by planting native fruiting trees with a grown-up.',
    account: 'Ramphastos_toco',
  },
  frog: {
    viewBox: '-107 -27 41 26',
    region: 'M-96 19 L-90 18 -87 17 -83 16 -82 11 -77 10 -77 7 -83 8 -86 11 -88 14 -94 16 Z',
    common: 'Red-eyed tree frog', scientific: 'Agalychnis callidryas',
    status: 'Least Concern', diet: 'Insects such as crickets and moths.',
    behavior: 'It rests on leaves by day and hunts at night.',
    habitat: 'Humid tropical forests near ponds.',
    range: 'From southern Mexico through Central America.',
    hello: 'Could you spot me sleeping on a green leaf? I tuck my bright feet under me and close my ruby eyes.',
    facts: [
      'The sticky pads on my toes help me climb smooth, wet leaves.',
      'My eggs start out on a leaf hanging over water. The tadpoles drop into the pond below!',
      'When I open my eyes suddenly, the flash of red can surprise a hungry predator.',
      'I hunt after dark. A cricket on a leaf makes a tasty meal.',
      'I hide the bright stripes on my sides by folding my legs against my body.',
    ],
    question: 'What helps me cling to a leaf?',
    answers: ['Sharp claws', 'A long tail', 'Sticky toe pads'], correct: 2,
    explanation: 'The little pads at the ends of my toes grip slippery leaves.',
    hint: 'Look at the round orange tips on my feet.',
    care: 'Leave pond plants in place. A leaf might be a nursery for tiny frog eggs.',
    account: 'Agalychnis_callidryas',
  },
  turtle: {
    viewBox: '-119 -29 119 70',
    region: 'M-75 4 L-69 9 -62 9 -61 6 -66 3 -59 1 -50 0 -49 -6 -54 -12 -62 -15 -69 -12 -75 -9 -79 -3 Z',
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
    viewBox: '45 -46 111 65',
    region: 'M73 16 L77 13 77 8 75 9 Z M80 28 L89 28 97 27 104 24 111 22 108 11 104 10 101 14 103 3 110 0 118 7 120 2 116 -4 114 -9 105 -8 98 -1 96 8 92 20 86 25 Z M118 8 L120 12 120 9 Z',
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
    viewBox: '-23 -78 187 110',
    region: 'M-10 58 L-3 59 5 54 15 60 31 60 50 56 80 56 105 55 134 54 144 46 142 32 122 20 120 4 111 -7 103 -7 97 10 83 7 76 6 67 24 48 29 36 31 32 29 31 32 18 40 10 36 -7 31 -11 39 Z',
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

export function portraitSheet(id: keyof typeof profiles) {
  return id === 'toucan' || id === 'frog' ? 'url(/crossings.webp)' : 'url(/animals.webp)'
}

export function showProfile(animal: { id: keyof typeof profiles, name: string, frame: number }) {
  const info = profiles[animal.id]
  field('animal-name').textContent = animal.name
  field('common').textContent = info.common
  field('scientific').textContent = info.scientific
  field('hello').textContent = info.hello
  field('care-tip').textContent = info.care
  field('conservation').textContent = 'IUCN · ' + info.status
  const portrait = profile.querySelector<HTMLElement>('.portrait')!
  portrait.style.backgroundImage = portraitSheet(animal.id)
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
  field('range-map').querySelector('svg')!.setAttribute('viewBox', info.viewBox)
  field('map-title').textContent = info.common + ' · ' + info.range
  field('region').setAttribute('d', info.region)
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
