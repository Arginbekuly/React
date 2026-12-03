import { useEffect, useRef, useState } from 'react'
import { Activity, AlertTriangle, ArrowUpRight, AudioLines, BatteryCharging, CircuitBoard, Crosshair, HeartPulse, Pause, Radio, Rocket, Shield, SlidersHorizontal, Terminal as TerminalIcon, Users, Wind, Wrench, Zap } from 'lucide-react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { actions, modules, powerNames, systems } from '../game/data.js'
import { actionBlock, clockText, quality, totalPower } from '../game/engine.js'

const icons = { oxygen:Wind, energy:BatteryCharging, hull:Shield, reactor:Activity, shield:Shield, engine:Rocket, signal:Radio, morale:HeartPulse }
const strength = value => value < 30 ? 'danger' : value < 55 ? 'warn' : 'good'

function Panel({ icon:Icon, title, tag, children, className = '' }) {
  return <section className={'panel ' + className}>
    <header className="panel-head"><Icon size={16}/><h2>{title}</h2>{tag && <span>{tag}</span>}</header>
    {children}
  </section>
}

function Meter({ stat, value }) {
  const Icon = icons[stat]
  return <div className={'meter ' + strength(value)}>
    <div><Icon size={15}/><span>{systems[stat]}</span><strong>{Math.round(value)}%</strong></div>
    <progress aria-label={systems[stat]} value={value} max="100"/>
  </div>
}

function CommandAction({ mission, id, dispatch }) {
  const action = actions[id]
  const remaining = Math.max(0, (mission.cooldowns[id] ?? 0) - mission.elapsed)
  const blocked = actionBlock(mission,id)
  return <button className="command-action" disabled={Boolean(blocked)} title={blocked || action.info}
    onClick={() => dispatch({type:'action',id})}>
    <span><strong>{action.name}</strong><small>{blocked && !remaining ? blocked : action.info}</small></span>
    <span className="action-cost">{remaining ? remaining + 's' : action.cost ? <><Zap size={12}/>{action.cost}</> : <ArrowUpRight size={14}/>}</span>
    {remaining > 0 && <progress aria-label={action.name + ' cooldown remaining'} value={remaining} max={action.cooldown}/>}
  </button>
}

function Schematic({ mission, selected, select }) {
  return <div className="schematic">
    <svg viewBox="0 0 500 350" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="hullTone" x2="1" y2="1"><stop stopColor="#103a49"/><stop offset=".48" stopColor="#102234"/><stop offset="1" stopColor="#08101e"/></linearGradient>
        <pattern id="mapGrid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 22V0h22" stroke="#5ba9c1" strokeOpacity=".16" fill="none" strokeWidth=".7"/></pattern>
      </defs>
      <path fill="url(#mapGrid)" d="M0 0h500v350H0Z"/>
      <g fill="none" stroke="#337484" opacity=".45"><circle cx="250" cy="175" r="138" strokeDasharray="2 6"/><circle cx="250" cy="175" r="113"/><path d="M14 33V14h22m428 0h22v19M14 317v19h22m428 0h22v-19M250 4v342M6 175h488" strokeDasharray="3 6"/></g>
      <path d="M250 21 276 70 283 112 313 143 340 150 401 217 384 254 311 231 290 253 281 296 259 322 241 322 219 296 210 253 189 231 116 254 99 217 160 150 187 143 217 112 224 70Z" fill="url(#hullTone)" stroke="#5a9ca9" strokeWidth="1.4"/>
      <path d="M250 42 267 87 267 145 284 170 277 220 268 260 268 303m-18-261-17 45v58l-17 25 7 50 9 40v43m-93-61-26-22 59-61 33 7m156 76 26-22-59-61-33 7m-39-22h-52m4 79h44m-47 26h50m-132-40 66-28m169 28-66-28" fill="none" stroke="#6198a4" strokeOpacity=".7"/>
      <path d="M250 89v188m-108-77h216m-108-11-75-32m75 32 75-32" fill="none" stroke="#4effed" strokeWidth="1.5" className="energy-flow"/>
      <circle cx="250" cy="189" r="27" fill="#06e2eb" opacity=".11"/>
      <circle cx="250" cy="189" r="22" fill="none" stroke="#28eedf" strokeWidth="2" strokeDasharray="6 3" className="thruster"/>
      <path d="M229 298l2 21m20-17v25m19-29-2 21" stroke="#29ddeb" strokeWidth="3" className="thruster"/>
    </svg>
    {modules.map(module => {
      const Icon = icons[module.stat]
      const affected = module.stat in (mission.event?.hit ?? {})
      return <button key={module.id} className={'map-node ' + (affected ? 'danger' : strength(mission.stats[module.stat]))}
        style={{left:module.x + '%',top:module.y + '%'}} aria-pressed={module.id === selected}
        title={module.name} aria-label={module.name} onClick={() => select(module.id)}>
        <Icon size={18}/><span>{module.name}</span>
      </button>
    })}
  </div>
}

const thresholds = { life:22, engines:16, shields:17, comms:15, repair:22 }
const powerEffects = { life:'oxygen and morale', engines:'engine condition', shields:'shield strength', comms:'signal strength', repair:'hull and reactor' }

function PowerControls({ mission, dispatch }) {
  const previous = useRef({})
  const used = totalPower(mission.power)
  const commit = id => {
    if (previous.current[id] === undefined) return
    dispatch({type:'allocationCommit',id,previous:previous.current[id]})
    delete previous.current[id]
  }
  return <Panel icon={SlidersHorizontal} title="Power distribution" tag={used + ' / 100%'}>
    <div className="power-controls">
      {Object.entries(mission.power).map(([id, value]) => <label key={id}>
        <span>{powerNames[id]} <strong className={value < thresholds[id] ? 'warn' : ''}>{value}%</strong></span>
        <input type="range" min="0" max="100" value={value} title={'Affects ' + powerEffects[id]} disabled={mission.status !== 'active'}
          onFocus={() => { previous.current[id] ??= value }}
          onPointerDown={() => { previous.current[id] = value }}
          onPointerUp={() => commit(id)}
          onPointerCancel={() => commit(id)}
          onKeyDown={() => { previous.current[id] ??= value }}
          onKeyUp={() => commit(id)}
          onBlur={() => commit(id)}
          onChange={event => dispatch({type:'allocate',id,value:Number(event.target.value)})}/>
        <small className={value < thresholds[id] ? 'warn' : ''}>{value < thresholds[id] ? 'Low power · ' : ''}{powerEffects[id]}</small>
      </label>)}
      <small>{100-used}% unassigned. Lower a circuit to free capacity.</small>
      <button className="button secondary" onClick={() => dispatch({type:'balance'})}>Auto balance</button>
    </div>
  </Panel>
}

function Telemetry({ mission }) {
  return <Panel icon={Activity} title="Live telemetry" tag="90s WINDOW">
    <div className="chart"><ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <LineChart data={mission.history} margin={{top:16,left:-25,right:13,bottom:0}}>
        <CartesianGrid stroke="#18313c" strokeDasharray="3 4"/>
        <XAxis dataKey="time" tickFormatter={value => value + 's'} tick={{fill:'#8b9caa',fontSize:10}} stroke="#243746" minTickGap={16}/>
        <YAxis domain={[0,100]} ticks={[0,25,50,75,100]} tick={{fill:'#8b9caa',fontSize:10}} stroke="#243746"/>
        <Tooltip contentStyle={{background:'#0b1623',border:'1px solid #2f5963'}} labelFormatter={value => 'Mission + ' + value + 's'} formatter={value => Math.round(value) + '%'}/>
        <Legend wrapperStyle={{fontSize:11}}/>
        <Line isAnimationActive={false} type="monotone" dot={false} dataKey="oxygen" name="Oxygen" stroke="#53f3e6" strokeWidth={2}/>
        <Line isAnimationActive={false} type="monotone" dot={false} dataKey="reactor" name="Reactor" stroke="#ffba59" strokeWidth={2}/>
        <Line isAnimationActive={false} type="monotone" dot={false} dataKey="energy" name="Energy" stroke="#729eff" strokeWidth={2}/>
      </LineChart>
    </ResponsiveContainer></div>
  </Panel>
}

function Terminal({ mission, dispatch }) {
  const [value,setValue] = useState('')
  const [history,setHistory] = useState([])
  const [cursor,setCursor] = useState(0)
  const [draft,setDraft] = useState('')
  const [cleared,setCleared] = useState(-1)
  const [commands,setCommands] = useState([])
  const output = useRef(null)
  const lines = mission.log.filter(entry => entry.id > cleared && (entry.type === 'terminal' || commands.some(command => command.response === entry.id))).slice(0,8).reverse()
  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight
  },[mission.logId,commands,cleared])
  function submit(event) {
    event.preventDefault()
    const text = value.trim()
    if (!text) return
    setHistory([...history,text])
    setCursor(history.length + 1)
    setValue('')
    setDraft('')
    if (text.toLowerCase() === 'clear') { setCleared(mission.logId); setCommands([]); return }
    setCommands([...commands,{text,response:mission.logId + 1}].slice(-16))
    dispatch({type:'command',text})
  }
  function navigate(event) {
    if (!['ArrowUp','ArrowDown'].includes(event.key)) return
    event.preventDefault()
    if (cursor === history.length) setDraft(value)
    const next = Math.max(0,Math.min(history.length,cursor + (event.key === 'ArrowUp' ? -1 : 1)))
    setCursor(next)
    setValue(next === history.length ? (cursor === history.length ? value : draft) : history[next])
  }
  return <Panel icon={TerminalIcon} title="Command terminal" tag="AURORA SHELL">
    <div className="terminal-output" ref={output} role="log" aria-label="Terminal output">
      {cleared === -1 && <p>KESTREL OS 7.7 / Type help for commands.</p>}
      {lines.map(entry => <div className="terminal-line" key={entry.id}>{commands.filter(command => command.response === entry.id).map(command => <p key={command.response} className="command-echo">&gt; {command.text}</p>)}<p>{entry.text}</p></div>)}
    </div>
    <form className="terminal-form" onSubmit={submit}>
      <label htmlFor="terminal-input">❯</label>
      <input id="terminal-input" aria-label="Terminal command" autoComplete="off" spellCheck="false" maxLength={100}
        value={value} disabled={mission.status !== 'active'} placeholder="Enter command" onChange={event => setValue(event.target.value)} onKeyDown={navigate}/>
      {!value && <i className="terminal-cursor" aria-hidden="true"/>}
      <button type="submit" aria-label="Run command"><ArrowUpRight size={17}/></button>
    </form>
  </Panel>
}

export default function Dashboard({ mission, dispatch, pause }) {
  const [selected,setSelected] = useState('reactor')
  const critical = ['oxygen','hull','reactor'].some(stat => mission.stats[stat] < 28)
  const module = modules.find(item => item.id === selected)
  const lowSystems = Object.entries(mission.stats).filter(([,value]) => value < 55)
  const event = mission.event
  return <main className={'dashboard shell' + (critical ? ' critical' : '')}>
    <div className="mission-overview">
      <div><div className="eyebrow"><span className="status-dot"/> MISSION CLOCK</div><strong className={'countdown ' + (mission.remaining <= 30 ? 'urgent' : '')} aria-label="Mission time remaining">{clockText(mission.remaining)}</strong></div>
      <div><div className="eyebrow">MISSION STATUS</div><strong>{mission.status === 'paused' ? 'Paused' : event ? 'Emergency' : 'In progress'}</strong><small>{mission.difficulty} difficulty</small></div>
      <div><div className="eyebrow"><Users size={14}/> CREW ALIVE</div><strong>{mission.crew}<em> / 12</em></strong></div>
      <div><div className="eyebrow">SHIP CONDITION</div><strong>{quality(mission.stats)}<em>%</em></strong></div>
      <button className="button secondary" onClick={pause}><Pause size={17}/> Pause</button>
    </div>
    {event && <Panel icon={AlertTriangle} title={event.title} tag={Math.max(0,18 - mission.elapsed + event.started) + 's TO RESPOND'} className="event-panel event-banner">
          <p aria-live="polite">{event.detail}</p><div className="event-options">{event.options.map(([label,cost], index) => <button className="button" key={label} disabled={mission.stats.energy < cost} onClick={() => dispatch({type:'respond',id:event.id,option:index})}>{label}<small>{cost} energy</small></button>)}</div>
        </Panel>}
    <div className="command-grid">
      <div className="panel-stack">
        <Panel icon={HeartPulse} title="System vitals" tag="LIVE"><div className="vitals">{Object.entries(mission.stats).map(([key,value]) => <Meter key={key} stat={key} value={value}/>)}</div></Panel>
        <Panel icon={AudioLines} title="AURORA" tag="ONBOARD AI"><p className="aurora-text" aria-live="polite">{mission.aurora}</p>{mission.rescueAt !== null && <p className="rescue-timer">RESCUE ETA {clockText(Math.max(0,mission.rescueAt - mission.elapsed))}</p>}</Panel>
      </div>
      <div className="panel-stack">
        <Panel icon={Crosshair} title="Kestrel schematic" tag="USV–077" className={event?.id === 'meteor' ? 'impact' : ''}>
          <Schematic mission={mission} selected={selected} select={setSelected}/>
          <div className="module-control"><div className="module-title"><span className="status-dot"/><strong>{module.name}</strong><span>{Math.round(mission.stats[module.stat])}%</span></div>
            {module.actions.map(id => <CommandAction key={id} mission={mission} id={id} dispatch={dispatch}/>)}
          </div>
        </Panel>

      </div>
      <div className="panel-stack">
        <PowerControls mission={mission} dispatch={dispatch}/>
        <Panel icon={Wrench} title="Emergency controls" tag="MANUAL"><div className="action-list">{['drones','power','shutdown','pods'].map(id => <CommandAction key={id} mission={mission} id={id} dispatch={dispatch}/>)}</div></Panel>
        <details className="panel system-diagnostics">
          <summary><CircuitBoard size={15}/> System diagnostics <span>{lowSystems.length} flagged</span></summary>
          <ul>{lowSystems.length ? lowSystems.map(([key,value]) => <li key={key}>{systems[key]} <strong className={strength(value)}>{Math.round(value)}%</strong></li>) : <li>All eight systems above the warning threshold.</li>}</ul>
        </details>
      </div>
    </div>
    <div className="console-grid">
      <Telemetry mission={mission}/>
      <Panel icon={CircuitBoard} title="Event log" tag="RECORDER"><div className="event-log" aria-label="Event log">{mission.log.filter(entry => entry.type !== 'terminal').map(entry => <p key={entry.id} className={entry.type}><time>+{clockText(entry.at)}</time>{entry.text}</p>)}</div></Panel>
      <Terminal mission={mission} dispatch={dispatch}/>
    </div>
  </main>
}
