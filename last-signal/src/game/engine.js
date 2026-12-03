import { achievements, actions, emergencies, endings, modes, powerNames, systems } from './data.js'

export const initialPower = { life:24, engines:17, shields:19, comms:16, repair:24 }
const clamp = (n, low = 0, high = 100) => Math.min(high, Math.max(low, n))
export const totalPower = power => Object.values(power).reduce((sum, value) => sum + value, 0)
export const quality = stats => Math.round(Object.values(stats).reduce((sum, value) => sum + value, 0) / 8)
export const clockText = value => `${Math.floor(value / 60).toString().padStart(2,'0')}:${(value % 60).toString().padStart(2,'0')}`
const logEntry = (state, text, type) => ({ text, type, at:state.elapsed, id:state.logId + 1 })
const report = (state, text, type = 'info') => ({
  ...state, logId:state.logId + 1, log:[logEntry(state, text, type), ...state.log].slice(0, 50),
})
const change = (stats, effects = {}, cost = 0) => Object.fromEntries(
  Object.entries(stats).map(([key, value]) => [key,clamp(value + (effects[key] ?? 0) - (key === 'energy' ? cost : 0))]),
)
function unlock(state, id) {
  return state.earned.includes(id) ? state : { ...state, earned:[...state.earned, id] }
}
function random(state) {
  const seed = (Math.imul(state.seed, 1664525) + 1013904223) >>> 0
  return [{ ...state, seed }, seed / 4294967296]
}

export function createMission(difficulty = 'Commander', seed = Date.now(), id = String(seed), scenario = null) {
  const stats = { oxygen:77, energy:79, hull:74, reactor:66, shield:62, engine:69, signal:57, morale:78 }
  const offset = difficulty === 'Cadet' ? 7 : difficulty === 'Nightmare' ? -8 : 0
  const initial = change(stats, Object.fromEntries(Object.keys(stats).map(key => [key,offset])))
  return report({
    id, difficulty, scenario, seed:seed >>> 0, status:'active', remaining:180, elapsed:0, crew:12, strain:0, stats:initial,
    power:{ ...initialPower }, powerUsed:0, cooldowns:{}, event:null, eventCount:0, resolved:0, nextEvent:scenario ? 5 : 9 + (seed >>> 0) % 8,
    previousEvent:null, rescueAt:null, decoded:false, secret:false, earned:[], ending:null, log:[], logId:0,
    history:[{ time:0, ...initial }], aurora:'Command link established. Restore communications early if you want a rescue option.',
  }, 'Emergency command authority accepted.', 'good')
}

export function actionBlock(state, id) {
  const action = actions[id]
  if (!action) return 'Unknown action.'
  if (state.status !== 'active') return 'Mission clock is stopped.'
  if (state.cooldowns[id] > state.elapsed) return 'System cooling down.'
  if (state.stats.energy < action.cost) return 'Insufficient energy.'
  if (id === 'distress' && state.rescueAt !== null) return 'A rescue vessel is already en route.'
  if (id === 'distress' && state.stats.signal < 65) return 'Communications must reach 65%.'
  if (id === 'pods' && state.stats.hull < 25) return 'Escape pod bay requires 25% hull.'
  return ''
}

function finish(state, ending) {
  const win = ending !== 'lost'
  const raw = state.crew * 230 + quality(state.stats) * 12 + state.resolved * 180 + (win ? 600 + modes[state.difficulty].bonus : 0)
  let result = { ...state, status:'ended', ending, score:Math.round(raw * (ending === 'pods' ? .67 : 1)), rating:win ? (state.crew === 12 && quality(state.stats) >= 72 ? 'S' : state.crew >= 9 ? 'A' : 'B') : 'F' }
  if (win && state.stats.oxygen >= 90) result = unlock(result, 'guardian')
  if (win && state.crew === 12) result = unlock(result, 'everyone')
  if (ending === 'damaged') result = unlock(result, 'odds')
  if (ending === 'hero' && state.resolved === state.eventCount) result = unlock(result, 'perfect')
  if (win && state.difficulty === 'Nightmare') result = unlock(result, 'nightmare')
  return report(result, endings[ending][0], win ? 'good' : 'danger')
}

function resolve(state, name, effects = {}, cost = 0) {
  const event = state.event
  let result = report({
    ...state, event:null, resolved:state.resolved + 1, stats:change(state.stats, effects, cost),
    decoded:state.decoded || (event.id === 'unknown' && name === 'Decode carrier'),
    aurora:`${event.title} contained. Crew stations are reporting in.`,
  }, `${event.title} contained · ${name}`, 'good')
  if (state.elapsed - event.started <= 4) result = unlock(result, 'speed')
  if (result.resolved >= 5) result = unlock(result, 'engineer')
  return result
}

function perform(state, id) {
  const blocked = actionBlock(state, id)
  if (blocked) return report(state, blocked, 'warn')
  const action = actions[id]
  let result = report({
    ...state, stats:change(state.stats, action.fx, action.cost),
    cooldowns:{ ...state.cooldowns, [id]:state.elapsed + action.cooldown },
    aurora:id === 'shutdown' ? 'Core output reduced. The auxiliary bus will have to carry us.' : `${action.name} confirmed, Commander.`,
  }, action.name, 'good')
  if (action.clears?.includes(state.event?.id)) result = resolve(result, action.name)
  if (id === 'power') result = { ...result, power:{ ...initialPower } }
  if (id === 'distress') result = unlock({ ...result, rescueAt:state.elapsed + 36, aurora:'Distress signal acknowledged. Rescue vessel ETA 36 seconds.' }, 'contact')
  if (id === 'pods') return finish(result, 'pods')
  return result
}

function nextEmergency(state) {
  const [rolled, value] = random(state)
  const [seeded, delay] = random(rolled)
  const available = emergencies.filter(event => event.id !== state.previousEvent)
  const selected = (state.eventCount === 0 && emergencies.find(event => event.id === state.scenario))
    || available[Math.floor(value * available.length)]
  return report({
    ...seeded, stats:change(state.stats, selected.hit),
    event:{ ...selected, started:state.elapsed }, eventCount:state.eventCount + 1, previousEvent:selected.id,
    nextEvent:state.elapsed + modes[state.difficulty].interval + Math.floor(delay * 9) - 4,
    aurora:`${selected.title}. ${selected.detail}`,
  }, selected.title, 'danger')
}

function recommendation(state) {
  const s = state.stats
  if (state.event) return `Commander, ${state.event.title.toLowerCase()} is still active. A response is available.`
  if (s.oxygen < 37) return 'Commander, oxygen levels are becoming uncomfortable. Boost life support.'
  if (s.reactor < 38) return 'Reactor below tolerance. Stabilize the core before the grid drops.'
  if (s.energy < 23) return 'Auxiliary reserves are low. Emergency redistribution can buy us time.'
  if (s.morale < 40) return 'Commander, the crew is counting on you. Open an internal channel.'
  if (s.signal >= 65 && state.rescueAt === null) return 'We have a carrier lock. A distress call can bring help.'
  if (state.remaining < 40) return 'Against all statistical expectations, we are still alive.'
  return 'Crew stations are holding. Keep an eye on your weakest system.'
}

function tick(state) {
  let result = { ...state, elapsed:state.elapsed + 1, remaining:state.remaining - 1 }
  const p = state.power
  const s = state.stats
  const d = modes[state.difficulty].scale
  const shift = {
    oxygen:(p.life - 22) * .057 - .20 * d + (s.reactor < 30 ? -.29 : 0),
    energy:.91 + (s.reactor - 50) * .016 - (totalPower(p) / 100) * .47 - (d - 1) * .37,
    hull:(p.repair - 22) * .043 - .12 * d + (s.shield < 25 ? -.27 : 0),
    reactor:(p.repair - 23) * .033 - .20 * d + (s.energy < 18 ? -.33 : 0),
    shield:(p.shields - 17) * .054 - .17 * d,
    engine:(p.engines - 16) * .056 - .15 * d,
    signal:(p.comms - 15) * .073 - .12 * d,
    morale:(p.life - 20) * .018 - .10 * d + (s.oxygen < 40 ? -.54 : 0),
  }
  for (const [key, drain] of Object.entries(state.event?.drain ?? {})) shift[key] -= drain * d
  if (state.event && result.elapsed - state.event.started >= 18) {
    result = report({ ...result, event:null }, `${state.event.title} response window expired.`, 'warn')
  }
  result.stats = change(s, shift)
  if (result.elapsed >= state.nextEvent && !result.event && result.remaining > 3) result = nextEmergency(result)
  const current = result.stats
  result.strain = current.oxygen < 24 || current.hull < 24 || current.reactor < 17 ? state.strain + 1 : 0
  if (result.strain && result.strain % 6 === 0) {
    result = report({ ...result, crew:Math.max(0, state.crew - 1) }, 'Crew casualty confirmed.', 'danger')
  }
  if (result.elapsed % 2 === 0) result.history = [...state.history, { time:result.elapsed, ...current }].slice(-46)
  if (result.elapsed % 10 === 0 && result.aurora === state.aurora) result.aurora = recommendation(result)
  if (result.crew === 0 || current.hull <= 0 || current.reactor <= 0) return finish(result, 'lost')
  if (state.rescueAt !== null && result.elapsed >= state.rescueAt) return finish(result, 'rescue')
  if (result.remaining > 0) return result
  if (current.oxygen < 18 || current.hull < 17 || current.reactor < 15) return finish(result, 'lost')
  if (result.decoded && result.secret && current.signal >= 55) return finish(result, 'unknown')
  if (result.crew === 12 && Object.entries(current).every(([key, value]) => value >= (key === 'energy' ? 30 : 55))) return finish(result, 'hero')
  return finish(result, 'damaged')
}

export function reducer(state, input) {
  if (input.type === 'pause') {
    if (state.status === 'active') return { ...state, status:'paused' }
    if (state.status === 'paused') return { ...state, status:'active' }
  }
  if (state.status !== 'active') return state
  switch (input.type) {
    case 'tick': return tick(state)
    case 'action': return perform(state, input.id)
    case 'respond': {
      if (state.event?.id !== input.id) return state
      const option = state.event.options[input.option]
      if (!option || state.stats.energy < option[1]) return state
      return resolve(state, option[0], option[2], option[1])
    }
    case 'balance': return report({ ...state, power:{ ...initialPower } }, 'Power grid balanced.', 'good')
    case 'allocate': {
      if (!Object.hasOwn(powerNames,input.id) || !Number.isFinite(input.value)) return state
      const max = 100 - totalPower(state.power) + state.power[input.id]
      const value = clamp(Math.round(input.value),0,max)
      if (value === state.power[input.id]) return state
      return { ...state, power:{ ...state.power, [input.id]:value } }
    }
    case 'allocationCommit': {
      if (state.power[input.id] === input.previous || !Object.hasOwn(powerNames,input.id)) return state
      const changed = { ...state, powerUsed:state.powerUsed + 1 }
      return changed.powerUsed >= 3 ? unlock(changed, 'power') : changed
    }
    case 'command': return execute(state, input.text)
    default: return state
  }
}

export const commandNames = ['help','status','scan','repair','distress','crew','oxygen','power','shield','clear','diagnostics','override']
function execute(state, raw) {
  const command = raw.trim().toLowerCase()
  const say = (message) => report(state, message, 'terminal')
  switch (command) {
    case 'help': return say(commandNames.join(' · '))
    case 'status': return say(`${clockText(state.remaining)} remaining · ${state.crew}/12 crew · ship ${quality(state.stats)}%`)
    case 'scan': return say(state.event ? `${state.event.title}: ${state.event.detail}` : 'No active emergencies detected.')
    case 'repair': return perform(state, 'drones')
    case 'distress': return perform(state, 'distress')
    case 'crew': return say(`${state.crew}/12 alive · morale ${Math.round(state.stats.morale)}%`)
    case 'oxygen': return say(`Oxygen ${Math.round(state.stats.oxygen)}%`)
    case 'power': return say(Object.entries(state.power).map(([key,value]) => `${powerNames[key]} ${value}%`).join(' · '))
    case 'shield': return say(`Shield strength ${Math.round(state.stats.shield)}%`)
    case 'diagnostics': return say(Object.entries(state.stats).map(([key,value]) => `${systems[key]} ${Math.round(value)}%`).join(' · '))
    case 'override': return perform(state, 'power')
    case 'lastsignal': return unlock(report({ ...state, secret:true }, 'ARCHIVE UNSEALED · Decode the unknown carrier if it returns. Keep the antenna above 55%.', 'terminal'), 'secret')
    case 'clear': return state
    case '': return state
    default: return say(`Unknown command “${command.slice(0, 60)}”. Type help.`)
  }
}

export function missionRecord(state, name, date = new Date().toISOString()) {
  return { id:state.id, name:name.trim().slice(0,20) || 'Commander', date, score:state.score, crew:state.crew, ending:state.ending, difficulty:state.difficulty }
}

export function recordMission(profile, entry) {
  if (profile.recorded.includes(entry.id)) return profile
  return {
    ...profile, recorded:[...profile.recorded, entry.id],
    played:profile.played + 1, completed:profile.completed + Number(entry.ending !== 'lost'),
    survivors:profile.survivors + entry.crew,
    scores:[...profile.scores, entry].sort((a,b) => b.score - a.score || b.crew - a.crew || a.date.localeCompare(b.date)).slice(0,10),
  }
}

export function collect(profile, ids) {
  const unlocked = [...new Set([...profile.unlocked, ...ids.filter(id => Object.prototype.hasOwnProperty.call(achievements, id))])]
  return unlocked.length === profile.unlocked.length ? profile : { ...profile, unlocked }
}
