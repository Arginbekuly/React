import assert from 'node:assert/strict'
import test from 'node:test'
import { actions, emergencies } from './data.js'
import { collect, createMission, initialPower, missionRecord, recordMission, reducer, totalPower } from './engine.js'
import { emptyProfile, readLocal, writeLocal } from './browser.js'

function advance(mission, seconds = 1) {
  for (let i = 0; i < seconds; i++) mission = reducer(mission,{type:'tick'})
  return mission
}
const action = (mission,id) => reducer(mission,{type:'action',id})
const say = (mission,text) => reducer(mission,{type:'command',text})

test('countdown progresses in whole seconds, pauses every gameplay input, and restarts cleanly', () => {
  let mission = advance(createMission('Commander',31),3)
  mission = action(mission,'reactor')
  assert.equal(mission.remaining,177)
  const paused = reducer(mission,{type:'pause'})
  assert.strictEqual(paused,advance(paused,10))
  assert.strictEqual(paused,action(paused,'boost'))
  const resumed = advance(reducer(paused,{type:'pause'}))
  assert.equal(resumed.remaining,176)
  assert.equal(resumed.cooldowns.reactor,mission.cooldowns.reactor)
  const restarted = createMission('Commander',32)
  assert.equal(restarted.remaining,180)
  assert.equal(restarted.crew,12)
  assert.deepEqual(restarted.cooldowns,{})
})

test('all seeded emergencies inflict damage, offer alternatives, and can be resolved only once', () => {
  for (const emergency of emergencies) {
    const start = createMission('Commander',42,emergency.id,emergency.id)
    const before = advance(start,4)
    const incident = advance(before)
    assert.equal(incident.event.id,emergency.id)
    assert.equal(incident.eventCount,1)
    const hit = Object.keys(emergency.hit)[0]
    assert.ok(incident.stats[hit] < before.stats[hit])
    const response = {type:'respond',id:incident.event.id,option:0}
    const resolved = reducer(incident,response)
    const alternative = reducer(incident,{...response,option:1})
    assert.notDeepEqual(resolved.stats,alternative.stats)
    assert.equal(resolved.event,null)
    assert.equal(resolved.resolved,1)
    assert.ok(resolved.earned.includes('speed'))
    assert.strictEqual(reducer(resolved,response),resolved)
    assert.notEqual(advance(incident,18).event?.id,emergency.id)
  }
})

test('allocation caps at 100%, affects the next simulation step, and supports automatic balancing', () => {
  const allocate = (state,id,value) => reducer(state,{type:'allocate',id,value})
  const start = createMission()
  assert.strictEqual(allocate(start,'life',100),start)
  const adjusted = allocate(allocate(start,'engines',0),'life',100)
  assert.equal(totalPower(adjusted.power),100)
  assert.equal(adjusted.power.life,41)
  assert.ok(advance(adjusted).stats.oxygen > advance(start).stats.oxygen)
  assert.ok(advance(adjusted).stats.engine < advance(start).stats.engine)
  assert.deepEqual(reducer(adjusted,{type:'balance'}).power,initialPower)
  let recorded = start
  for (const value of [23,24,22]) {
    const previous = recorded.power.life
    recorded = reducer(allocate(recorded,'life',value),{type:'allocationCommit',id:'life',previous})
  }
  assert.ok(recorded.earned.includes('power'))
})

test('terminal reads live state and shares action costs, cooldowns, and the secret unlock', () => {
  const start = createMission()
  const status = say(start,'status')
  assert.match(status.log[0].text,/03:00.*12\/12/)
  for (const command of ['help','scan','crew','oxygen','power','shield','diagnostics']) assert.equal(say(start,command).log[0].type,'terminal')
  const repaired = say(start,'repair')
  assert.equal(repaired.stats.energy,start.stats.energy - actions.drones.cost)
  assert.deepEqual(say(repaired,'repair').stats,repaired.stats)
  assert.match(say(start,'distress').log[0].text,/65%/)
  assert.equal(say(start,'override').stats.energy,100)
  assert.equal(say(start,'lastsignal').secret,true)
  assert.ok(say(start,'lastsignal').earned.includes('secret'))
  assert.match(say(start,'gibberish').log[0].text,/Unknown command/)
  assert.strictEqual(say(start,'clear'),start)
})

function play(seed, difficulty, scenario, hidden = false) {
  let mission = createMission(difficulty,seed,'run',scenario)
  if (hidden) mission = say(mission,'lastsignal')
  const repairs = [['oxygen','boost',74],['reactor','reactor',74],['hull','drones',70],['signal','comms',70],['engine','engine',69],['shield','shield',69],['morale','crew',70]]
  while (mission.status === 'active') {
    if (mission.event) mission = reducer(mission,{type:'respond',id:mission.event.id,option:0})
    if (mission.stats.energy < 25 && (mission.cooldowns.power ?? 0) <= mission.elapsed) mission = action(mission,'power')
    if (mission.stats.energy > 27) {
      const repair = repairs.find(([stat,id,threshold]) => mission.stats[stat] < threshold && (mission.cooldowns[id] ?? 0) <= mission.elapsed)
      if (repair) mission = action(mission,repair[1])
    }
    mission = advance(mission)
  }
  return mission
}

test('active play wins without an early escape on every difficulty and preserves values in bounds', () => {
  for (const difficulty of ['Cadet','Commander','Nightmare']) {
    const runs = Array.from({length:12},(_, seed) => play(seed+200,difficulty))
    assert.ok(runs.some(run => run.ending === 'hero' && run.crew === 12),difficulty)
    assert.ok(runs.every(run => run.remaining >= 0 && Object.values(run.stats).every(value => value >= 0 && value <= 100)))
  }
})

test('endings cover rescue, evacuation, failure, damaged survival, and the secret carrier', () => {
  const start = createMission('Commander',39)
  const rescue = action(action(start,'comms'),'distress')
  assert.equal(rescue.rescueAt,36)
  assert.equal(advance(rescue,36).ending,'rescue')
  const pods = action(start,'pods')
  assert.equal(pods.ending,'pods')
  assert.strictEqual(advance(pods,20),pods)
  const lost = advance({ ...start, stats:{...start.stats,reactor:.01} })
  assert.equal(lost.ending,'lost')
  assert.equal(advance({ ...start, remaining:1, stats:{...start.stats,hull:43} }).ending,'damaged')
  assert.equal(play(77,'Cadet','unknown',true).ending,'unknown')
})

test('records and achievements persist once, keep the top ten, and tolerate unavailable storage', () => {
  const ended = action(createMission('Nightmare',908,'test-id'),'pods')
  assert.ok(ended.earned.includes('nightmare'))
  let profile = collect(emptyProfile(),ended.earned)
  const entry = missionRecord(ended,'  Kestrel  ','2026-12-03T00:00:00.000Z')
  profile = recordMission(profile,entry)
  assert.strictEqual(recordMission(profile,entry),profile)
  for (let i = 0; i < 12; i++) profile = recordMission(profile,{...entry,id:'score' + i,score:i * 500})
  assert.equal(profile.played,13)
  assert.equal(profile.completed,13)
  assert.equal(profile.survivors,156)
  assert.equal(profile.scores.length,10)
  assert.equal(profile.scores[0].score,5500)
  assert.equal(entry.name,'Kestrel')
  const cache = new Map()
  const storage = { setItem:(key,value) => cache.set(key,value), getItem:key => cache.get(key) }
  assert.equal(writeLocal('profile',profile,storage),true)
  assert.deepEqual(readLocal('profile',emptyProfile(),storage),profile)
  const unavailable = { getItem:() => { throw Error() }, setItem:() => { throw Error() } }
  assert.equal(writeLocal('profile',profile,unavailable),false)
  assert.deepEqual(readLocal('profile',emptyProfile(),unavailable),emptyProfile())
})
