import { BookOpen, Leaf, MapPin, Waves, Footprints, X, createElement } from 'lucide'

export const profiles = {
  turtle: {
    common: 'Yellow-spotted river turtle', scientific: 'Podocnemis unifilis',
    status: 'Vulnerable', diet: 'Fruits, seeds and water plants.',
    behavior: 'Females dig nests in sandy banks to lay their eggs.',
    habitat: 'Rivers, lakes and flooded forests.',
    range: 'The Amazon and Orinoco river basins in South America.',
    fact: 'Instead of pulling its head straight back, this turtle folds its neck sideways under its shell.',
    account: 'Podocnemis_unifilis',
  },
  otter: {
    common: 'Asian small-clawed otter', scientific: 'Aonyx cinereus',
    status: 'Vulnerable', diet: 'Crabs, snails and small fish.',
    behavior: 'Family groups hunt and play together.',
    habitat: 'Shallow streams, marshes and mangroves.',
    range: 'South and Southeast Asia, from India to Indonesia.',
    fact: 'Its short claws leave its sensitive fingertips free to feel for prey in muddy water.',
    account: 'Amblonyx_cinereus',
  },
  kingfisher: {
    common: 'Common kingfisher', scientific: 'Alcedo atthis',
    status: 'Least Concern', diet: 'Mostly small fish, plus aquatic insects.',
    behavior: 'It watches from a perch and dives headfirst to catch fish.',
    habitat: 'Streams, ponds and rivers with clear water.',
    range: 'Across much of Europe and Asia and parts of North Africa.',
    fact: 'A pair digs a tunnel into a riverbank and raises its chicks in a chamber at the end.',
    account: 'Alcedo_atthis',
  },
}

export const profile = document.querySelector<HTMLDialogElement>('#profile')!

export function showProfile(animal: { id: keyof typeof profiles, name: string, frame: number }) {
  const info = profiles[animal.id]
  const title = document.createElement('h2')
  title.id = 'animal-name'
  title.textContent = animal.name
  const portrait = document.createElement('div')
  portrait.className = 'portrait'
  portrait.style.backgroundPosition = (animal.frame % 3) * -96 + 'px ' + Math.floor(animal.frame / 3) * -96 + 'px'
  const common = document.createElement('strong')
  common.textContent = info.common
  const scientific = document.createElement('i')
  scientific.textContent = info.scientific
  const status = document.createElement('span')
  status.textContent = 'IUCN · ' + info.status
  status.className = info.status === 'Vulnerable' ? 'vulnerable' : 'stable'
  const close = document.createElement('button')
  close.ariaLabel = 'Close profile'
  close.append(createElement(X))
  close.onclick = () => profile.close()
  profile.replaceChildren(close, portrait, title, common, scientific, status)
  for (const [icon, label, value] of [
    [Leaf, 'Diet', info.diet], [Footprints, 'Behavior', info.behavior],
    [Waves, 'Habitat', info.habitat], [MapPin, 'Range', info.range],
  ] as const) {
    const row = document.createElement('p')
    const heading = document.createElement('b')
    heading.textContent = label
    row.append(createElement(icon), heading, value)
    profile.append(row)
  }
  const fact = document.createElement('aside')
  const prompt = document.createElement('b')
  prompt.textContent = 'Did you know?'
  fact.append(prompt, info.fact)
  const sources = document.createElement('footer')
  sources.append(createElement(BookOpen))
  for (const [label, href] of [
    ['Animal Diversity Web', 'https://animaldiversity.org/accounts/' + info.account + '/'],
    ['IUCN Red List', 'https://www.iucnredlist.org/search?query=' + encodeURIComponent(info.scientific) + '&searchType=species'],
  ]) {
    const link = document.createElement('a')
    link.href = href
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.textContent = label
    sources.append(link)
  }
  profile.append(fact, sources)
  profile.showModal()
  profile.scrollTop = 0
}
