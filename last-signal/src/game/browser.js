export function emptyProfile() {
  return { played:0, completed:0, survivors:0, unlocked:[], scores:[], recorded:[] }
}
export const defaultSettings = { sound:false, voice:false, name:'Commander', difficulty:'Commander' }

export function readLocal(key, fallback, storage) {
  try {
    const value = JSON.parse((storage ?? localStorage).getItem('last-signal:' + key))
    if (!value || typeof value !== 'object' || Array.isArray(value)) return fallback
    return Object.fromEntries(Object.entries(fallback).map(([field, initial]) => {
      const supplied = value[field]
      const valid = Array.isArray(initial) ? Array.isArray(supplied) : typeof initial === typeof supplied
      return [field, valid ? supplied : initial]
    }))
  } catch { return fallback }
}

export function writeLocal(key, value, storage) {
  try {
    (storage ?? localStorage).setItem('last-signal:' + key,JSON.stringify(value))
    return true
  } catch { return false }
}

let context
export function sound(kind = 'click') {
  try {
    const Audio = window.AudioContext ?? window.webkitAudioContext
    if (!Audio) return
    context ??= new Audio()
    void context.resume().catch(() => {})
    const sequences = {
      click:[480], intro:[230,160], warning:[660,540,660], meteor:[90,56], recovery:[425,575],
      success:[330,440,550,660], fail:[286,202,121],
    }
    const frequencies = sequences[kind] ?? sequences.click
    frequencies.forEach((frequency,index) => {
      const start = context.currentTime + index * .12
      const oscillator = context.createOscillator()
      const envelope = context.createGain()
      oscillator.type = kind === 'meteor' ? 'triangle' : 'sine'
      oscillator.frequency.setValueAtTime(frequency,start)
      envelope.gain.setValueAtTime(.001,start)
      envelope.gain.exponentialRampToValueAtTime(kind === 'click' ? .03 : .10,start+.023)
      envelope.gain.exponentialRampToValueAtTime(.001,start+.16)
      oscillator.connect(envelope).connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start+.17)
    })
  } catch { /* Web Audio can be unavailable in embedded browsers. */ }
}

export function announce(text) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return
  const message = new SpeechSynthesisUtterance(text)
  message.rate = .91
  message.pitch = .86
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(message)
}

export function downloadReport(text) {
  const url = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'last-signal-mission-report.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url),1000)
}
