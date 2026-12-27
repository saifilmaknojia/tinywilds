import { Volume2, Square, RotateCcw, createElement } from 'lucide'

const recordings = new Map([
  ['Alcedo atthis', {
    file: '/calls/common-kingfisher.mp3',
    description: 'Listen for three high, quick whistles above the background sounds.',
    credit: 'Marie-Lan Taÿ Pamart · XC476785 (excerpt)',
    source: 'https://commons.wikimedia.org/wiki/File:Alcedo_atthis_-_Common_Kingfisher_XC476785.mp3',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  }],
])

const panel = document.getElementById('call')!
const play = panel.querySelector('button')!
const audio = panel.querySelector('audio')!
const label = panel.querySelector('small')!
const notice = panel.querySelector<HTMLElement>('[aria-live]')!
const [source, license] = panel.querySelectorAll('a')
let attempt = 0

function ready() {
  play.replaceChildren(createElement(Volume2), 'Play call')
}

function stop() {
  attempt++
  audio.pause()
  audio.currentTime = 0
  ready()
}

export function prepareCall(scientific: string) {
  stop()
  const recording = recordings.get(scientific)
  panel.hidden = !recording
  notice.textContent = ''
  if (!recording) {
    audio.removeAttribute('src')
    audio.load()
    return
  }
  audio.src = recording.file
  label.textContent = recording.description
  source.textContent = recording.credit
  source.href = recording.source
  license.textContent = recording.license
  license.href = recording.licenseUrl
}

function playbackFailed() {
  stop()
  notice.textContent = 'Couldn’t play the call. Please try again.'
}

// A transfer can fail even after play() has resolved.
audio.onerror = () => {
  if (audio.error && !panel.hidden) playbackFailed()
}
play.onclick = async () => {
  if (!audio.paused) {
    stop()
    return
  }
  notice.textContent = ''
  if (audio.error) audio.load()
  const current = ++attempt
  play.replaceChildren(createElement(Square), 'Stop call')
  try {
    await audio.play()
  } catch {
    if (current === attempt) playbackFailed()
  }
}
audio.onended = () => {
  if (audio.ended) play.replaceChildren(createElement(RotateCcw), 'Replay call')
}
document.getElementById('profile')!.addEventListener('close', stop)
