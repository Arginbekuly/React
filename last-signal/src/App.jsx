import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Activity, ArrowRight, AudioLines, Award, BookOpen, CircleHelp, Clock3, Crosshair, Download, Maximize, Play, Radio, RotateCcw, Settings, Share2, Shield, TriangleAlert, Trophy, Users, Volume2, VolumeX, X } from 'lucide-react'


import { SpaceArt, Starfield } from './components/Space.jsx'
import { achievements, emergencies, endings, modes, systems } from './game/data.js'
import { clockText, collect, createMission, missionRecord, quality, recordMission, reducer } from './game/engine.js'
import { announce, defaultSettings, downloadReport, emptyProfile, readLocal, sound, writeLocal } from './game/browser.js'

const Dashboard = lazy(() => import('./components/Dashboard.jsx'))
const PerformanceRadar = lazy(() => import('./components/PerformanceRadar.jsx'))

const opening = [
  'WARNING: Critical system failure detected.',
  'Main reactor unstable.',
  'Oxygen supply compromised.',
  'Emergency command authority transferred to you.',
]
const modeNotes = { Cadet:'More reserves. Slower failures.', Commander:'Standard reserves and event timing.', Nightmare:'Fewer reserves. Faster failures.' }
const dialogNames = { help:'Mission briefing', scores:'High scores', settings:'Settings', achievements:'Achievements', pause:'Mission paused' }

function Brand() {
  return <span className="brand"><span className="brand-mark"><Activity size={22}/></span><span>LAST<span className="brand-accent">SIGNAL</span><small>KESTREL FLIGHT NETWORK</small></span></span>
}

function Header({ page, open, settings, update, fullscreen }) {
  return <header className="topbar"><div className="shell topbar-inner">
    <Brand/>
    {page === 'menu' ? <nav aria-label="Main menu">
      <button onClick={() => open('help')}><CircleHelp size={16}/><span>How to Play</span></button>
      <button onClick={() => open('scores')}><Trophy size={16}/><span>High Scores</span></button>
      <button onClick={() => open('achievements')}><Award size={16}/><span>Achievements</span></button>
    </nav> : <div className="uplink"><span className="status-dot"/> KESTREL COMMAND UPLINK</div>}
    <div className="top-actions">
      {page !== 'menu' && <button className="icon-button" onClick={fullscreen} aria-label="Toggle fullscreen" title="Toggle fullscreen"><Maximize size={17}/></button>}
      <button className="icon-button" aria-label={settings.sound ? 'Mute sound' : 'Unmute sound'} title={settings.sound ? 'Mute sound' : 'Unmute sound'} aria-pressed={settings.sound} onClick={() => update({sound:!settings.sound})}>{settings.sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button>
      <button className="icon-button" aria-label="Settings" title="Settings" onClick={() => open('settings')}><Settings size={18}/></button>
    </div>
  </div></header>
}

function Footer() {
  return <footer className="site-footer"><div className="shell">
    <span><span className="status-dot"/> AURORA LINK ONLINE</span><span>USV KESTREL <b> / </b> FLIGHT RECORDER 077</span><span>SECTOR 09 <b> // </b> KEPLER-186f</span>
  </div></footer>
}

function Landing({ difficulty, choose, start, open }) {
  return <main className="landing shell">
    <div className="hero">
      <motion.div className="hero-content" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.55}}>
        <div className="incident"><span className="status-dot"/> DISTRESS SIGNAL DETECTED</div>
        <h1 className="hero-title">LAST<span data-text="SIGNAL">SIGNAL</span></h1>
        <p className="hero-tagline">180 seconds. 12 lives. One chance.</p>
        <p className="hero-description">The Kestrel is breaking apart in deep orbit. Take the command deck, keep the ship alive, and bring your crew home.</p>
        <fieldset className="difficulty"><legend>SELECT DIFFICULTY</legend>
          <div>{Object.keys(modes).map(mode => <label key={mode}>
            <input type="radio" name="difficulty" value={mode} checked={difficulty === mode} onChange={() => choose(mode)}/>
            <span><b>{mode}</b><small>{modes[mode].label}</small></span>
          </label>)}</div>
          <small className="difficulty-note">{modeNotes[difficulty]}</small>
        </fieldset>
        <div className="hero-actions">
          <button className="button primary" onClick={() => start()}><Play size={17} fill="currentColor"/> Start Mission <ArrowRight size={18}/></button>
          <button className="button secondary" onClick={() => open('help')}><BookOpen size={16}/> How to Play</button>
        </div>
      </motion.div>
      <SpaceArt/>
    </div>
    <div className="mission-strip" aria-label="Initial mission conditions">
      <div><Clock3/><span><small>MISSION WINDOW</small><strong>03:00</strong></span><span className="strip-note">COUNTDOWN</span></div>
      <div><Users/><span><small>CREW MANIFEST</small><strong>12 <em>ON BOARD</em></strong></span><span className="strip-note">VITALS LIVE</span></div>
      <div><Shield/><span><small>VESSEL STATUS</small><strong className="warn">CRITICAL</strong></span><span className="strip-note"><i/> ALERT</span></div>
    </div>
  </main>
}

function Intro({ begin }) {
  const [line,setLine] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setLine(value => Math.min(opening.length - 1,value+1)),1250)
    const end = setTimeout(begin,6000)
    return () => { clearInterval(timer); clearTimeout(end) }
  },[begin])
  return <main className="intro shell">
    <motion.div className="intro-card" initial={{opacity:0,scale:.98}} animate={{opacity:1,scale:1}}>
      <TriangleAlert size={52}/><div className="eyebrow">PRIORITY TRANSMISSION / USV–077</div>
      <h1>Emergency uplink</h1>
      <div className="intro-messages" role="log" aria-live="polite">{opening.slice(0,line+1).map(text => <motion.p key={text} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}}>{text}</motion.p>)}</div>
      <button className="button secondary" onClick={begin}>Skip introduction <ArrowRight size={16}/></button>
    </motion.div>
  </main>
}

function Dialog({ title, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => { dialog.close() }
  },[])
  return <dialog ref={ref} className="dialog" aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === ref.current) close() }}>
    <div className="dialog-content"><header><h2 id="dialog-title">{title}</h2><button aria-label="Close dialog" className="icon-button" onClick={close}><X size={19}/></button></header>{children}</div>
  </dialog>
}

function Scores({ profile }) {
  const best = profile.scores[0]?.score ?? 0
  const survival = profile.played ? Math.round(profile.survivors / (profile.played * 12) * 100) : 0
  return <>
    <p className="muted">Top 10 scores are stored locally on this device.</p>
    <div className="score-metrics">{[['Missions played',profile.played],['Completed',profile.completed],['Best score',best.toLocaleString()],['Crew survival',survival + '%'],['Achievements',profile.unlocked.length + ' / 10']].map(([label,value]) => <div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div>
    {profile.scores.length ? <ol className="score-list">{profile.scores.map(entry => <li key={entry.id}><div><strong>{entry.name}</strong><small>{entry.difficulty} · {endings[entry.ending]?.[0]} · {entry.crew}/12 crew · {new Date(entry.date).toLocaleDateString()}</small></div><b>{entry.score.toLocaleString()}</b></li>)}</ol>
      : <p className="empty"><Trophy size={25}/> Complete a mission to enter the flight records.</p>}
  </>
}

function SettingsPanel({ settings, update, fullscreen }) {
  return <div className="settings-form">
    <label className="setting">Commander name<input value={settings.name} maxLength={20} onChange={event => update({name:event.target.value})}/></label>
    <label className="setting"><span>Sound effects <small>Alarms, controls, and mission cues</small></span><input type="checkbox" checked={settings.sound} onChange={event => update({sound:event.target.checked})}/></label>
    <label className="setting"><span>AURORA voice <small>Spoken alerts using your browser voice</small></span><input type="checkbox" checked={settings.voice} onChange={event => update({voice:event.target.checked})}/></label>
    <button className="button secondary" onClick={fullscreen}><Maximize size={16}/> Toggle fullscreen</button>
  </div>
}

function Briefing({ start }) {
  return <div className="briefing">
    <p>Keep oxygen, hull, and reactor above critical levels for three minutes. Losing any of those systems can cost crew members. Restore all systems to earn the strongest ending.</p>
    <ul><li><strong>Read the schematic.</strong> Select a compartment for its controls. Each action lists its energy cost and effect.</li>
      <li><strong>Reroute power.</strong> Lower one circuit to free capacity for another. Watch for low-power warnings.</li>
      <li><strong>Contain emergencies.</strong> Respond within 18 seconds. You can send for rescue at 65% signal or evacuate using escape pods.</li>
      <li><strong>Use the terminal.</strong> Try <code>help</code> or <code>diagnostics</code>. Press <kbd>P</kbd> to pause outside form controls.</li></ul>
    <label className="scenario-label">Practice an emergency <select defaultValue="" onChange={event => { if (event.target.value) start(event.target.value) }}>
      <option value="">Choose a scenario</option>{emergencies.map(event => <option key={event.id} value={event.id}>{event.title}</option>)}
    </select></label>
  </div>
}

function Ending({ mission, restart, menu }) {
  const [shareStatus,setShareStatus] = useState('')
  const [title,description,accent] = endings[mission.ending]
  const summary = ['LAST SIGNAL — ' + title,mission.difficulty + ' mission aboard USV Kestrel',mission.score.toLocaleString() + ' points · Grade ' + mission.rating,
    mission.crew + ' / 12 crew saved · ' + mission.resolved + ' / ' + mission.eventCount + ' emergencies resolved',
    'Elapsed ' + clockText(mission.elapsed) + ' · Overall condition ' + quality(mission.stats) + '%',
    ...Object.entries(mission.stats).map(([stat,value]) => systems[stat] + ' ' + Math.round(value) + '%')].join('\n')
  async function share() {
    try {
      await navigator.clipboard.writeText(summary)
      setShareStatus('Mission summary copied.')
    } catch {
      setShareStatus('Clipboard unavailable. Copy the summary below.')
    }
  }
  return <main className="ending shell" style={{'--result':accent}}>
    <motion.section initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} className="ending-card">
      <div className="eyebrow"><Radio size={15}/> FLIGHT RECORDER TRANSMISSION</div>
      <h1>{title}</h1><p>{description}</p>
      <div className="result-grid">
        <div className="result-stats"><dl><div><dt>Final score</dt><dd>{mission.score.toLocaleString()}</dd></div><div><dt>Performance</dt><dd>{mission.rating}</dd></div>
          <div><dt>Crew survival</dt><dd>{mission.crew} / 12</dd></div><div><dt>Emergencies resolved</dt><dd>{mission.resolved} / {mission.eventCount}</dd></div>
          <div><dt>Ship condition</dt><dd>{quality(mission.stats)}%</dd></div><div><dt>Elapsed</dt><dd>{clockText(mission.elapsed)}</dd></div></dl>
          <div className="result-systems">{Object.entries(mission.stats).map(([key,value]) => <span key={key}>{systems[key]} <b>{Math.round(value)}%</b></span>)}</div>
        </div>
        <Suspense fallback={<div className="radar"/>}><PerformanceRadar stats={mission.stats} accent={accent}/></Suspense>
      </div>
      <div className="ending-actions"><button className="button primary" onClick={restart}><RotateCcw size={15}/> Restart Mission</button>
        <button className="button secondary" onClick={menu}>Return to Main Menu</button>
        <button className="button secondary" onClick={() => downloadReport(summary)}><Download size={15}/> Report</button>
        <button className="button secondary" onClick={share}><Share2 size={15}/> Share</button></div>
      {shareStatus && <p className="share-status" role="status">{shareStatus}</p>}
      {shareStatus.startsWith('Clipboard') && <textarea className="share-text" aria-label="Mission summary" readOnly value={summary} onFocus={event => event.target.select()}/>}
    </motion.section>
  </main>
}

export default function App() {
  const [settings,setSettings] = useState(() => {
    const stored = readLocal('settings', defaultSettings)
    return { ...stored, difficulty:Object.hasOwn(modes,stored.difficulty) ? stored.difficulty : 'Commander' }
  })
  const [profile,setProfile] = useState(() => readLocal('profile', emptyProfile()))
  const [page,setPage] = useState('menu')
  const [mission,setMission] = useState(null)
  const [dialog,setDialog] = useState(null)
  const [toasts,setToasts] = useState([])
  const [notice,setNotice] = useState('')
  const settingsRef = useRef(settings)
  settingsRef.current = settings
  const announced = useRef(new Set(profile.unlocked))
  const feedback = useRef({ id:null, event:null, rescue:null, log:0, ended:false, urgent:false })
  const activated = useRef(false)
  const dialogPause = useRef(false)
  const missionName = useRef('')
  const clockCarry = useRef({ id:null, fraction:0 })
  const begin = useRef(() => {
    setPage('game')
    if (settingsRef.current.sound) sound('recovery')
  }).current
  const dispatch = input => setMission(state => state ? reducer(state,input) : state)

  useEffect(() => { writeLocal('settings',settings) },[settings])
  useEffect(() => { writeLocal('profile',profile) },[profile])
  useEffect(() => {
    if (page !== 'game' || mission?.status !== 'active') return
    const id = mission.id
    const carry = clockCarry.current
    let boundary = performance.now() - (carry.id === id ? carry.fraction : 0)
    function sync() {
      const due = Math.min(180,Math.floor((performance.now() - boundary) / 1000))
      if (due < 1) return
      boundary += due * 1000
      setMission(state => {
        if (state?.id !== id) return state
        let updated = state
        for (let step = 0; step < due && updated.status === 'active'; step++) updated = reducer(updated,{type:'tick'})
        return updated
      })
    }
    const timer = setInterval(sync,100)
    return () => {
      clearInterval(timer)
      clockCarry.current = { id, fraction:Math.min(999,performance.now() - boundary) }
    }
  },[page,mission?.id,mission?.status])
  useEffect(() => {
    if (!mission) return
    const fresh = mission.earned.filter(id => !announced.current.has(id))
    if (fresh.length) {
      fresh.forEach(id => announced.current.add(id))
      setToasts(list => [...list,...fresh])
    }
    const entry = mission.status === 'ended' ? missionRecord(mission,missionName.current) : null
    if (fresh.length || entry) setProfile(current => {
      const updated = collect(current,fresh)
      return entry ? recordMission(updated,entry) : updated
    })
  },[mission])
  useEffect(() => {
    if (!toasts.length) return
    const timer = setTimeout(() => setToasts(list => list.slice(1)),3300)
    return () => clearTimeout(timer)
  },[toasts])
  useEffect(() => {
    if (!mission || page !== 'game' || !activated.current) return
    const last = feedback.current
    const same = last.id === mission.id
    const event = mission.event
    const urgent = mission.remaining <= 30
    const newest = mission.log[0]
    const newEvent = event && (!same || event.started !== last.event)
    const newRescue = mission.rescueAt !== null && (!same || mission.rescueAt !== last.rescue)
    const recovery = same && newest?.id !== last.log && newest?.type === 'good'
    if (mission.status === 'ended' && (!same || !last.ended)) {
      if (settingsRef.current.sound) sound(mission.ending === 'lost' ? 'fail' : 'success')
      if (settingsRef.current.voice) announce(endings[mission.ending][0])
    } else if (newEvent || newRescue || (urgent && !last.urgent)) {
      if (settingsRef.current.sound) sound(event?.id === 'meteor' ? 'meteor' : newRescue ? 'recovery' : 'warning')
      if (settingsRef.current.voice) announce(newEvent ? event.title + '. ' + event.detail : newRescue ? 'Rescue vessel en route.' : 'Thirty seconds remaining.')
    } else if (recovery && settingsRef.current.sound) sound('recovery')
    feedback.current = { id:mission.id, event:event?.started, rescue:mission.rescueAt, log:newest?.id, ended:mission.status === 'ended', urgent }
  },[mission,page])

  function update(patch) {
    activated.current = true
    if (patch.sound === true) sound()
    if (patch.voice === false) window.speechSynthesis?.cancel()
    if (patch.voice === true) announce('Aurora voice channel enabled.')
    setSettings(current => ({...current,...patch}))
  }
  function start(scenario = null, difficulty = settings.difficulty) {
    activated.current = true
    void import('./components/Dashboard.jsx')
    dialogPause.current = false
    if (settings.sound) sound('intro')
    if (settings.voice) announce(opening[0])
    const seed = crypto.getRandomValues(new Uint32Array(1))[0]
    missionName.current = settings.name
    setMission(createMission(difficulty,seed,Date.now() + '-' + seed,scenario))
    setDialog(null)
    setPage('intro')
    window.scrollTo(0,0)
  }
  function open(which) {
    if (settings.sound) sound()
    if (page === 'game' && mission?.status === 'active') {
      dispatch({type:'pause'})
      dialogPause.current = true
    }
    setDialog(which)
  }
  function close() {
    setDialog(null)
    if (dialogPause.current) {
      dialogPause.current = false
      dispatch({type:'pause'})
    }
  }
  function menu() {
    dialogPause.current = false
    setDialog(null)
    setMission(null)
    setPage('menu')
    window.scrollTo(0,0)
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { setNotice('Fullscreen is unavailable in this browser.') }
  }
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''),3500)
    return () => clearTimeout(timer)
  },[notice])
  useEffect(() => {
    function keyboard(event) {
      if (event.repeat || event.key.toLowerCase() !== 'p' || event.target.closest('input,textarea,select,[contenteditable]')) return
      if (dialog === 'pause') close()
      else if (page === 'game' && mission?.status === 'active' && !dialog) open('pause')
    }
    window.addEventListener('keydown',keyboard)
    return () => window.removeEventListener('keydown',keyboard)
  },[page, mission?.status, dialog, settings.sound])
  useEffect(() => {
    if (mission?.status === 'ended') window.scrollTo(0,0)
  },[mission?.status])
  const currentPage = mission?.status === 'ended' ? 'ending' : page
  return <MotionConfig reducedMotion="user"><div className={'app page-' + currentPage}>
    <Starfield/>
    <Header page={currentPage} open={open} settings={settings} update={update} fullscreen={fullscreen}/>
    {currentPage === 'menu' && <Landing difficulty={settings.difficulty} choose={difficulty => update({difficulty})} start={start} open={open}/>}
    {currentPage === 'intro' && <Intro begin={begin}/>}
    {currentPage === 'game' && <Suspense fallback={<main className='intro shell' role='status'><div className='deck-loading'><Activity size={36}/><span>Opening command deck…</span></div></main>}><Dashboard key={mission.id} mission={mission} dispatch={dispatch} pause={() => open('pause')}/></Suspense>}
    {currentPage === 'ending' && <Ending mission={mission} restart={() => start(mission.scenario,mission.difficulty)} menu={menu}/>}
    <Footer/>
    {dialog && <Dialog title={dialogNames[dialog]} close={close}>
      {dialog === 'help' && <Briefing start={start}/>}
      {dialog === 'scores' && <Scores profile={profile}/>}
      {dialog === 'settings' && <SettingsPanel settings={settings} update={update} fullscreen={fullscreen}/>}
      {dialog === 'achievements' && <div className="achievement-list">{Object.entries(achievements).map(([id,[title,detail]]) => <div key={id} className={profile.unlocked.includes(id) ? 'unlocked' : ''}><Award size={22}/><span><strong>{title}</strong><small>{detail}</small></span><small>{profile.unlocked.includes(id) ? 'Unlocked' : 'Locked'}</small></div>)}</div>}
      {dialog === 'pause' && <div className="pause-options"><p>Mission time and system cooldowns are paused.</p>
        <button className="button primary" onClick={close}><Play size={16}/> Resume mission</button>
        <button className="button secondary" onClick={() => start(mission.scenario,mission.difficulty)}><RotateCcw size={16}/> Restart mission</button>
        <button className="button secondary" onClick={menu}>Return to Main Menu</button></div>}
    </Dialog>}
    <AnimatePresence>{(toasts.length > 0 || notice) && <motion.aside className="toast" role="status" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}>
      {notice ? <><Crosshair size={22}/><strong>{notice}</strong></> : <><Award size={24}/><span><small>ACHIEVEMENT UNLOCKED</small><strong>{achievements[toasts[0]][0]}</strong></span></>}
    </motion.aside>}</AnimatePresence>
  </div></MotionConfig>
}
