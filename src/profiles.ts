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
      'My shell is part of my skeleton. My ribs are built right into it!',
      'I can swim underwater, but I have lungs like you. I come up for a breath.',
      'When the river floods the forest, I can swim between trees to find fallen fruit.',
      'A mother turtle uses her back feet to dig a nest in the sand.',
    ],
    question: 'How do I hide my head?',
    answers: ['Straight back', 'Sideways', 'Under a leaf'],
    correct: 1,
    explanation: 'That’s why turtles like me are called side-necked turtles.',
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
      'My claws are so short that I can feel around with my fingertips, even when I can’t see the bottom.',
      'I’m the smallest of all the otter species.',
      'My toes are only partly webbed. That helps me move them separately to pick things up.',
      'I have broad back teeth that can crack the hard shells of crabs and snails.',
      'My family uses different sounds to stay in touch. Listen for whistles and squeaks!',
    ],
    question: 'What helps me feel for crabs?',
    answers: ['My tail', 'My ears', 'My paws'],
    correct: 2,
    explanation: 'I can reach into a crack between rocks and feel what’s hiding there.',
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
      'A clear third eyelid protects my eyes when I dive. It works a bit like swimming goggles!',
      'I turn a fish around to swallow it headfirst, so its fins fold down smoothly.',
      'Sometimes I hover above the water, beating my wings while I look for fish.',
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

  function browse(offset: number) {
    const count = info.facts.length
    const index = ((lastFact.get(animal.id) ?? -1) + offset + count) % count
    lastFact.set(animal.id, index)
    field('fact').textContent = info.facts[index]
    field('counter').textContent = (index + 1) + ' of ' + count
  }
  const [previous, next] = profile.querySelectorAll<HTMLButtonElement>('.browse button')
  previous.onclick = () => browse(-1)
  next.onclick = () => browse(1)
  browse(1)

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
  const [account, assessment] = profile.querySelectorAll('a')
  account.href = 'https://animaldiversity.org/accounts/' + info.account + '/'
  assessment.href = 'https://www.iucnredlist.org/search?query=' + encodeURIComponent(info.scientific) + '&searchType=species'
  profile.showModal()
  profile.scrollTop = 0
}
