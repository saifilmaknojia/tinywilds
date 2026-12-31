import { reefProfiles } from './reefProfiles'
import { polarProfiles } from './polarProfiles'
import { waterholeProfiles } from './waterholeProfiles'
import { prepareCall } from './calls'
import { Leaf, MapPin, Waves, Footprints, createElement } from 'lucide'

// Regional sketches in longitude/latitude, clipped to land. SVG view boxes
// use negative latitude for north. See README for sources and limitations.
export const profiles = {
  ...waterholeProfiles,
  ...reefProfiles,
  ...polarProfiles,
  giraffe: {
    viewBox: '14 -19 46 42',
    region: 'M36 5 L39 6 42 5 43 2 41 -1 39 -1 36 1 Z',
    common: 'Reticulated giraffe', scientific: 'Giraffa reticulata',
    status: 'Endangered', diet: 'Leaves and shoots from trees and shrubs.',
    behavior: 'Browses among thorny branches with a long tongue.',
    habitat: 'Dry savannas and open woodlands.',
    range: 'Northern Kenya and parts of Ethiopia and Somalia in East Africa.',
    hello: 'Can you see the pale lines between my patches? They look like a net!',
    facts: [
      'I wrap my long tongue around leaves and pull them from the branch.',
      'My neck has seven bones, just like yours. Mine are much longer!',
      'I spread my front legs apart to reach the water when I drink.',
      'Each giraffe has its own pattern of patches. Researchers use photos to tell us apart.',
      'The little bumps on my head are bones covered in skin and hair. They’re called ossicones.',
    ],
    question: 'How do I pull leaves from a twig?',
    answers: ['With my hooves', 'With my tongue', 'With my tail'], correct: 1,
    explanation: 'My tongue curls around leaves so I can pull them off.',
    hint: 'Think of the part of your mouth that helps you taste.',
    care: 'Connected woodlands give giraffes room to travel between feeding spots.',
    source: 'https://giraffeconservation.org/giraffe-species/reticulated-giraffe/',
    credit: 'Giraffe Conservation Foundation',
  },
  elephant: {
    viewBox: '-26 -25 87 66',
    region: 'M-16 14 L-11 15 1 13 2 8 -4 8 -10 11 Z M13 11 L22 11 26 7 33 9 39 7 42 0 39 -8 36 -18 32 -26 25 -24 19 -19 13 -19 14 -12 23 -10 29 -4 30 3 22 6 14 6 Z',
    common: 'African savanna elephant', scientific: 'Loxodonta africana',
    status: 'Endangered', diet: 'Grasses, leaves, bark and fruit.',
    behavior: 'Family herds often follow an older female.',
    habitat: 'Grasslands, savannas and open woodland.',
    range: 'Parts of Africa south of the Sahara, especially eastern and southern Africa.',
    hello: 'My trunk is my nose and upper lip together. Watch what I can do with it!',
    facts: [
      'I draw water into my trunk and squirt it into my mouth to drink.',
      'The two little tips at the end of my trunk can pinch a blade of grass.',
      'I flap my big ears to help cool my body on hot days.',
      'A coating of mud helps protect my skin from the sun.',
      'Elephants make deep rumbles. Some are too low for people to hear.',
    ],
    question: 'What helps me cool down when I flap it?',
    answers: ['My trunk', 'My feet', 'My ears'], correct: 2,
    explanation: 'Blood flowing through my big ears loses heat to the air.',
    hint: 'Look for the two big fans beside my head.',
    care: 'Elephants need safe routes between feeding grounds and water holes.',
    source: 'https://www.worldwildlife.org/species/african-savanna-elephant',
    credit: 'World Wildlife Fund',
  },
  zebra: {
    viewBox: '7 -18 54 57',
    region: 'M33 8 L39 7 41 0 38 -9 35 -17 32 -25 29 -29 25 -25 19 -20 15 -18 17 -15 23 -17 28 -12 31 -4 Z',
    common: 'Plains zebra', scientific: 'Equus quagga',
    status: 'Near Threatened', diet: 'Mostly grass, with some leaves and stems.',
    behavior: 'Grazes together in family groups.',
    habitat: 'Grassy plains and open woodlands.',
    range: 'Eastern and southern Africa, from Ethiopia to South Africa.',
    hello: 'Look at the stripes on my face. Could you pick me out in a herd?',
    facts: [
      'My stripes form a pattern that is unique to me.',
      'My front teeth clip grass and my back teeth grind it up.',
      'My short mane stands up along my neck.',
      'Zebras can stand head to tail and swish flies away from each other’s faces.',
      'A baby zebra is called a foal. It can stand soon after birth.',
    ],
    question: 'What makes it easier to tell two zebras apart?',
    answers: ['Stripe patterns', 'Number of legs', 'Number of ears'], correct: 0,
    explanation: 'Each zebra has a different arrangement of stripes.',
    hint: 'Look at the black and white lines on my face.',
    care: 'Open grasslands let zebra herds move in search of fresh grass and water.',
    source: 'https://animals.sandiegozoo.org/animals/zebra',
    credit: 'San Diego Zoo Wildlife Alliance',
  },
  sloth: {
    viewBox: '-108 -26 85 67',
    region: 'M-86 15 L-83 14 -82 10 -77 9 -72 11 -61 7 -51 3 -44 -2 -37 -6 -40 -17 -48 -27 -51 -20 -47 -10 -57 -14 -67 -16 -76 -10 -81 0 -78 7 -84 9 Z',
    common: 'Brown-throated three-toed sloth', scientific: 'Bradypus variegatus',
    status: 'Least Concern', diet: 'Mostly leaves, with tender shoots and buds.',
    behavior: 'Long, curved claws hook over branches.',
    habitat: 'Tropical forests, high in the canopy.',
    range: 'From Honduras through parts of Central and South America.',
    hello: 'Welcome to my upside-down dining room. Can you spot the hooks that hold me up?',
    facts: [
      'I have three long, curved claws on each front foot. They hook over branches.',
      'Tiny algae can grow in my fur. They give it a green tint among the leaves.',
      'Leaves give me very little energy. Moving slowly helps me save it.',
      'I may be slow on land, but I can swim across a river!',
      'Rain runs down my fur when I hang upside down. My hair grows away from my belly.',
    ],
    question: 'What keeps me hanging from a branch?',
    answers: ['Curved claws', 'Sticky toes', 'My tail'], correct: 0,
    explanation: 'My claws curve like hooks around the branch.',
    hint: 'Look at the tips of my front feet.',
    care: 'Help protect connected treetops. Sloths use branches to travel between trees.',
    account: 'Bradypus_variegatus',
  },
  monkey: {
    viewBox: '-91 -17 21 20',
    region: 'M-81 9 L-79 9.5 -77 9 -75 10 -74 8 -75 5 -77 2 -78 3 -77 7 -80 8 Z',
    common: 'Colombian white-faced capuchin', scientific: 'Cebus capucinus',
    status: 'Vulnerable', diet: 'Fruit, insects and other small animals.',
    behavior: 'Travels in groups and searches for food during the day.',
    habitat: 'Forests, including woodland beside rivers.',
    range: 'Eastern Panama and northwestern Colombia in Central and South America.',
    hello: 'Watch my curling tail. When both hands are busy hunting for a snack, it helps me hold on!',
    facts: [
      'My tail can grip a branch while my hands search for food.',
      'I use my fingers to look for insects under loose bark.',
      'I travel with a group. We clean each other’s fur by grooming.',
      'A baby capuchin rides on its mother’s back as she moves through the trees.',
      'When I eat fruit, I can carry seeds away from the parent tree and help new trees grow.',
    ],
    question: 'What can help me hold on while I use both hands?',
    answers: ['My ears', 'My tail', 'My nose'], correct: 1,
    explanation: 'A gripping tail gives me extra support in the trees.',
    hint: 'Look for the part that curls behind me.',
    care: 'Keep your snacks packed away near wild monkeys so they keep finding their own food.',
    account: 'Cebus_capucinus',
  },
  crocodile: {
    viewBox: '-125 -33 72 51',
    region: 'M-106 23 L-102 17 -91 14 -84 9 -80 8 -77 6 -81 -4 -80 -6 -76 4 -74 10 -64 11 -65 9 -78 9 -85 16 -87 21 -90 20 -88 15 -96 17 -105 25 Z M-82 25 L-80 26 -80 25 Z M-85 22 L-78 22 -74 20 -78 20 -84 21 Z M-74 19 L-69 19 -70 18 -74 18 Z M-79 18 L-76 18 -77 17 Z',
    common: 'American crocodile', scientific: 'Crocodylus acutus',
    status: 'Vulnerable', diet: 'Fish, crabs, birds and other animals.',
    behavior: 'Basks in the sun and slips into water to cool off.',
    habitat: 'Coastal lagoons, mangroves, rivers and lakes.',
    range: 'Southern Florida, parts of the Caribbean, Mexico, Central America and northern South America, reaching Peru.',
    hello: 'Only my eyes and nostrils are above the water. Can you guess how much of me is hiding underneath?',
    facts: [
      'My eyes and nostrils sit high on my head. I can see and breathe while most of me stays underwater.',
      'I warm up by basking in the sun. I can cool off by sliding into the water.',
      'I sweep my muscular tail from side to side to push through the water.',
      'I can live where river water mixes with salty seawater. That mix is called brackish water.',
      'Baby crocodiles can call to their mother from inside their eggs!',
    ],
    question: 'What pushes me through the water?',
    answers: ['My teeth', 'My nostrils', 'My tail'], correct: 2,
    explanation: 'My powerful tail sweeps from side to side.',
    hint: 'Look behind my back legs.',
    care: 'Stay well back from the water’s edge in crocodile country and follow local safety signs.',
    account: 'Crocodylus_acutus',
  },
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
  if (id === 'clownfish' || id === 'greenTurtle' || id === 'shark') return 'url(/lagoon.webp)'
  if (id === 'seahorse' || id === 'clam' || id === 'manta') return 'url(/coral.webp)'
  if (id === 'shrimp' || id === 'wrasse') return 'url(/shallows.webp)'
  if (id === 'penguin' || id === 'seal' || id === 'petrel') return 'url(/ice.webp)'
  if (id === 'orca' || id === 'humpback' || id === 'krill') return 'url(/ocean.webp)'
  if (id === 'albatross' || id === 'toothfish') return 'url(/deep.webp)'
  if (id === 'lion' || id === 'hippo' || id === 'rhino') return 'url(/giants.webp)'
  if (id === 'warthog' || id === 'secretary' || id === 'fox') return 'url(/small.webp)'
  if (id === 'giraffe' || id === 'elephant' || id === 'zebra') return 'url(/plains.webp)'
  if (id === 'sloth' || id === 'monkey' || id === 'crocodile') return 'url(/neighbors.webp)'
  return id === 'toucan' || id === 'frog' ? 'url(/crossings.webp)' : 'url(/animals.webp)'
}

const places: Record<keyof typeof profiles, string> = {
  clownfish: 'Southeast Asia & nearby seas', greenTurtle: 'Warm oceans worldwide', clam: 'Indo-Pacific',
  seahorse: 'Indo-Pacific', manta: 'Indo-Pacific', shrimp: 'Indo-Pacific', wrasse: 'Indo-Pacific', shark: 'Indo-Pacific',
  penguin: 'Antarctica', seal: 'Antarctica', petrel: 'Antarctica', krill: 'Southern Ocean',
  orca: 'Oceans worldwide', humpback: 'Oceans worldwide', toothfish: 'Southern Ocean', albatross: 'Southern oceans',
  giraffe: 'East Africa', elephant: 'Sub-Saharan Africa', zebra: 'East & Southern Africa',
  lion: 'Africa & India', hippo: 'Sub-Saharan Africa', rhino: 'Southern & East Africa',
  warthog: 'Sub-Saharan Africa', secretary: 'Sub-Saharan Africa', fox: 'East & Southern Africa',
  sloth: 'Central & South America', monkey: 'Panama & Colombia', crocodile: 'The Americas',
  toucan: 'South America', frog: 'Mexico & Central America', turtle: 'South America',
  otter: 'South & Southeast Asia', kingfisher: 'Europe, Asia & North Africa',
}

function showRange(id: keyof typeof profiles) {
  const info = profiles[id]
  const map = field('range-picture')
  const zoom = field('range-zoom')
  field('range-place').textContent = places[id]
  const polar = id in polarProfiles
  const marine = polar || id in reefProfiles
  field('region').setAttribute('clip-path', marine ? 'none' : 'url(#coast)')
  field('region').setAttribute('mask', marine ? 'url(#sea)' : 'none')
  profile.querySelector('figcaption')!.textContent = polar ? 'Southern waters this animal visits' : marine ? 'Broad ocean region · scattered habitats' : 'Approximate native range'
  field('region').setAttribute('d', info.region)
  function render(close: boolean) {
    map.setAttribute('viewBox', close ? info.viewBox : polar ? '-180 -86 360 176' : '-180 -86 360 156')
    field('pacific-wrap').setAttribute('display', close && id === 'manta' ? 'inline' : 'none')
    map.classList.toggle('regional', close)
    field('map-title').textContent = info.common + (close ? ' · Regional map · ' : ' · World map · ') + info.range
    zoom.textContent = close ? 'World map' : 'Zoom in'
    zoom.onclick = () => render(!close)
  }
  render(false)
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
  showRange(animal.id)
  const [account, assessment] = profile.querySelectorAll<HTMLAnchorElement>('footer a')
  account.textContent = 'credit' in info ? info.credit : 'Animal Diversity Web'
  account.href = 'source' in info ? info.source : 'https://animaldiversity.org/accounts/' + info.account + '/'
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
