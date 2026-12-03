export const systems = {
  oxygen: 'Oxygen', energy: 'Energy', hull: 'Hull integrity', reactor: 'Reactor stability',
  shield: 'Shield strength', engine: 'Engine condition', signal: 'Communication', morale: 'Crew morale',
}

export const powerNames = {
  life: 'Life support', engines: 'Engines', shields: 'Shields', comms: 'Communications', repair: 'Repair systems',
}

export const modes = {
  Cadet: { scale: .72, interval: 30, bonus: 0, label: 'Relaxed' },
  Commander: { scale: 1, interval: 24, bonus: 450, label: 'Standard' },
  Nightmare: { scale: 1.38, interval: 18, bonus: 1000, label: 'Extreme' },
}

export const actions = {
  seal: { name: 'Seal oxygen leak', cost: 8, cooldown: 19, info: 'Oxygen +19, clears active leaks', fx: { oxygen: 19 }, clears: ['leak'] },
  drones: { name: 'Deploy repair drones', cost: 13, cooldown: 20, info: 'Hull +19, engines +5', fx: { hull: 19, engine: 5 }, clears: ['drones'] },
  reactor: { name: 'Stabilize reactor', cost: 12, cooldown: 17, info: 'Reactor +24', fx: { reactor: 24 }, clears: ['instability', 'overload'] },
  comms: { name: 'Restore communication', cost: 9, cooldown: 15, info: 'Signal +28', fx: { signal: 28 }, clears: ['comms'] },
  shield: { name: 'Recharge shields', cost: 10, cooldown: 14, info: 'Shields +25', fx: { shield: 25 }, clears: ['collapse'] },
  engine: { name: 'Repair engines', cost: 11, cooldown: 16, info: 'Engines +25', fx: { engine: 25 }, clears: ['engine', 'navigation'] },
  distress: { name: 'Send distress signal', cost: 10, cooldown: 30, info: 'Requires 65% signal. Rescue ETA 36s.' },
  boost: { name: 'Boost life support', cost: 11, cooldown: 17, info: 'Oxygen +24, morale +4', fx: { oxygen: 24, morale: 4 } },
  crew: { name: 'Reassure crew', cost: 3, cooldown: 18, info: 'Morale +24', fx: { morale: 24 }, clears: ['panic'] },
  power: { name: 'Emergency power redistribution', cost: 0, cooldown: 28, info: 'Energy +27, shields −12, balanced allocation', fx: { energy: 27, shield: -12 } },
  shutdown: { name: 'Emergency shutdown', cost: 0, cooldown: 35, info: 'Reactor +33, energy −18, engines −12', fx: { reactor: 33, energy: -18, engine: -12 }, clears: ['instability', 'overload'] },
  pods: { name: 'Activate escape pods', cost: 15, cooldown: 0, info: 'Evacuate now. At least 25% hull required.' },
}

export const modules = [
  { id:'life', name:'Life support', stat:'oxygen', actions:['seal','boost','crew'], x:50, y:31 },
  { id:'reactor', name:'Main reactor', stat:'reactor', actions:['reactor','shutdown'], x:50, y:54 },
  { id:'engine', name:'Propulsion', stat:'engine', actions:['engine'], x:50, y:80 },
  { id:'shield', name:'Shield generator', stat:'shield', actions:['shield','drones'], x:29, y:56 },
  { id:'comms', name:'Communications', stat:'signal', actions:['comms','distress'], x:71, y:56 },
]

export const emergencies = [
  { id:'meteor', title:'Meteor impact', detail:'Debris has struck the outer hull.', hit:{hull:-13, shield:-11}, drain:{hull:.37}, options:[['Weld breach',9,{hull:13}],['Divert shields',4,{hull:7,shield:-7}]] },
  { id:'leak', title:'Oxygen leakage', detail:'Pressure is falling in the crew deck.', hit:{oxygen:-10}, drain:{oxygen:.74}, options:[['Seal bulkhead',7,{oxygen:14}],['Isolate deck',2,{oxygen:7,morale:-6}]] },
  { id:'storm', title:'Solar storm', detail:'Charged particles are flooding the shield grid.', hit:{shield:-16,signal:-9}, drain:{shield:.47}, options:[['Repolarize shields',9,{shield:14}],['Ground antenna',3,{shield:5,signal:-8}]] },
  { id:'comms', title:'Communication failure', detail:'The long-range antenna has lost its lock.', hit:{signal:-23}, drain:{signal:.48}, options:[['Reboot transmitter',7,{signal:23}],['Use relay',3,{signal:11}]] },
  { id:'engine', title:'Engine malfunction', detail:'Thrust is uneven across the drive cluster.', hit:{engine:-19}, drain:{engine:.49}, options:[['Replace coupling',8,{engine:21}],['Disable faulty drive',2,{engine:7,hull:-4}]] },
  { id:'instability', title:'Reactor instability', detail:'The core is oscillating above tolerance.', hit:{reactor:-15}, drain:{reactor:.66}, options:[['Inject coolant',9,{reactor:20}],['Vent chamber',4,{reactor:14,oxygen:-7}]] },
  { id:'overload', title:'Electrical overload', detail:'A damaged junction is draining the reserves.', hit:{energy:-12,reactor:-8}, drain:{energy:.53}, options:[['Reroute junction',4,{energy:10,reactor:8}],['Cut the circuit',0,{shield:-8,signal:-5}]] },
  { id:'collapse', title:'Shield collapse', detail:'The aft shield grid has gone dark.', hit:{shield:-22}, drain:{hull:.26}, options:[['Restart emitters',8,{shield:22}],['Rotate the ship',3,{shield:7,engine:-8}]] },
  { id:'panic', title:'Crew panic', detail:'Emergency calls are overwhelming the crew channel.', hit:{morale:-21}, drain:{morale:.55}, options:[['Open crew channel',4,{morale:23}],['Assign stations',0,{morale:12,engine:-4}]] },
  { id:'navigation', title:'Navigation failure', detail:'The flight computer is compensating for a bad fix.', hit:{engine:-10,signal:-10}, drain:{engine:.46}, options:[['Recalibrate',7,{engine:17,signal:7}],['Take manual control',3,{engine:9,morale:-3}]] },
  { id:'drones', title:'Repair drone malfunction', detail:'A drone is cutting into an intact bulkhead.', hit:{hull:-9}, drain:{hull:.44}, options:[['Recall swarm',5,{hull:9}],['Kill local power',0,{reactor:-5}]] },
  { id:'unknown', title:'Unknown external signal', detail:'An unregistered carrier is repeating the ship’s call sign.', hit:{signal:-6}, drain:{signal:.25}, options:[['Decode carrier',8,{signal:14}],['Jam transmission',2,{signal:6}]] },
]

export const endings = {
  hero: ['Hero of the Stars','The Kestrel holds steady. Every member of your crew answers roll call.','#51fff1'],
  damaged: ['Against All Odds','The Kestrel will wear these scars for years. The survivors will get to tell the story.','#ffbe62'],
  rescue: ['The Last Transmission','Something answered your call. A rescue vessel is bringing the survivors home.','#78adff'],
  pods: ['Abandon Ship','The escape pods clear the Kestrel and carry the survivors into the quiet.','#ffbe62'],
  lost: ['Lost in Space','The Kestrel’s signal falls silent. The flight recorder sends its final log.','#ff546c'],
  unknown: ['The Unknown Signal','The carrier opens a corridor beyond charted space. The Kestrel follows it.','#c4a0ff'],
}

export const achievements = {
  contact:['First Contact','Transmit a distress call.'],
  engineer:['Master Engineer','Resolve five emergencies in one mission.'],
  guardian:['Oxygen Guardian','Finish a successful mission at 90% oxygen or higher.'],
  everyone:['No One Left Behind','Save all twelve crew members.'],
  odds:['Against All Odds','Reach the corresponding mission ending.'],
  perfect:['Perfect Commander','Earn Hero of the Stars and resolve every emergency.'],
  power:['Power Master','Manually redistribute power three times in one mission.'],
  speed:['Speed Repair','Resolve an emergency within four seconds.'],
  secret:['The Last Signal','Discover the hidden terminal command.'],
  nightmare:['Nightmare Survivor','Complete a mission on Nightmare.'],
}
