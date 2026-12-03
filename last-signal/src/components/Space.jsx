import { useEffect, useRef } from 'react'
import { Crosshair, Radio } from 'lucide-react'

export function Starfield() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let frame, width, height, x = 0, y = 0, targetX = 0, targetY = 0
    const stars = Array.from({ length:230 }, (_, i) => ({
      x:((i * 1543) % 997) / 997, y:((i * 8677) % 983) / 983, size:(i % 13 === 0 ? 1.35 : .42 + i % 5 * .16), depth:i % 4 + 1,
    }))
    function render(time) {
      ctx.clearRect(0,0,width,height)
      x += (targetX - x) * .04
      y += (targetY - y) * .04
      stars.forEach((star, i) => {
        const drift = media.matches ? 0 : time * star.depth * .00055
        const px = ((star.x * width + x * star.depth + drift) % width + width) % width
        const py = ((star.y * height + y * star.depth) % height + height) % height
        ctx.globalAlpha = .17 + .42 * (.5 + .5 * Math.sin(i * .8 + time * .0014))
        ctx.fillStyle = i % 9 === 0 ? '#50e9ee' : '#c9dbe8'
        ctx.beginPath()
        ctx.arc(px,py,star.size,0,Math.PI * 2)
        ctx.fill()
      })
    }
    const size = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const ratio = Math.min(devicePixelRatio || 1, 2)
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio,0,0,ratio,0,0)
      render(0)
    }
    const draw = time => { render(time); frame = requestAnimationFrame(draw) }
    const move = event => { targetX = (event.clientX / innerWidth - .5) * 12; targetY = (event.clientY / innerHeight - .5) * 9 }
    const motion = () => {
      cancelAnimationFrame(frame)
      targetX = 0
      targetY = 0
      if (media.matches) render(0)
      else frame = requestAnimationFrame(draw)
    }
    size()
    motion()
    window.addEventListener('resize',size)
    window.addEventListener('pointermove',move)
    media.addEventListener('change',motion)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize',size)
      window.removeEventListener('pointermove',move)
      media.removeEventListener('change',motion)
    }
  },[])
  return <canvas className="starfield" aria-hidden="true" ref={ref}/>
}

const skin = 'M75 359 186 321 226 277 296 269 336 234 393 226 505 157 639 144 713 88 774 77 725 142 685 187 611 217 536 276 492 326 435 343 389 377 312 388 261 430 220 435 202 405 125 427 95 414Z'

export function SpaceArt() {
  return <div className="space-art">
    <svg className="space-scene" viewBox="0 0 850 525" role="img" aria-label="The damaged Kestrel silhouetted against the teal crescent of Kepler-186f">
      <defs>
        <radialGradient id="planetAura"><stop offset=".69" stopColor="#0a313b" stopOpacity="0"/><stop offset=".83" stopColor="#15e5eb" stopOpacity=".30"/><stop offset=".9" stopColor="#21a4a4" stopOpacity=".13"/><stop offset="1" stopColor="#0a697b" stopOpacity="0"/></radialGradient>
        <radialGradient id="planetBody" cx=".26" cy=".13" r=".83"><stop stopColor="#427e77"/><stop offset=".28" stopColor="#194c57"/><stop offset=".58" stopColor="#091925"/><stop offset=".86" stopColor="#070e19"/><stop offset="1" stopColor="#060b14"/></radialGradient>
        <linearGradient id="planetEdge" x2=".65" y2="1"><stop stopColor="#51fff1" stopOpacity=".85"/><stop offset=".45" stopColor="#196472" stopOpacity=".47"/><stop offset=".84" stopColor="#182337" stopOpacity=".13"/></linearGradient>
        <linearGradient id="plating" x1=".21" y1="0" x2=".87" y2=".67"><stop stopColor="#668d99"/><stop offset=".25" stopColor="#355665"/><stop offset=".5" stopColor="#1b2f40"/><stop offset=".77" stopColor="#0d1521"/><stop offset="1" stopColor="#293f4d"/></linearGradient>
        <linearGradient id="deck" x2=".7" y2="1"><stop stopColor="#90a7ac"/><stop offset=".34" stopColor="#426777"/><stop offset=".66" stopColor="#182b3b"/><stop offset="1" stopColor="#2d4553"/></linearGradient>
        <linearGradient id="engineBurn"><stop stopColor="#13adb4" stopOpacity="0"/><stop offset=".68" stopColor="#25e2f4" stopOpacity=".52"/><stop offset="1" stopColor="#c4fff7"/></linearGradient>
        <pattern id="blueprint" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0 26V0h26" fill="none" stroke="#568296" strokeOpacity=".17" strokeWidth=".7"/></pattern>
        <pattern id="panels" width="18" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><path d="M0 12V0h18M4 3h10" fill="none" stroke="#9db7bd" strokeOpacity=".24" strokeWidth=".65"/></pattern>
        <filter id="glow"><feGaussianBlur stdDeviation="3.2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="mist"><feGaussianBlur stdDeviation="12"/></filter>
        <filter id="planetTexture"><feTurbulence type="fractalNoise" baseFrequency=".021 .048" numOctaves="4" seed="15"/><feColorMatrix type="matrix" values="0 0 0 0 .36  0 0 0 0 .74  0 0 0 0 .77  2 0 0 0 -.78"/></filter>
        <clipPath id="planetClip"><circle cx="475" cy="255" r="191"/></clipPath>
      </defs>
      <path d="M70 49H799V467H70Z" fill="url(#blueprint)" opacity=".65"/>
      <g fill="none" stroke="#6c9ca9" strokeOpacity=".28">
        <circle cx="475" cy="255" r="217" strokeDasharray="2 7"/><circle cx="475" cy="255" r="237" strokeDasharray="1 12"/>
        <path d="M168 347C184 260 669 94 798 132S620 348 442 393 132 421 168 347Z" transform="rotate(-8 482 256)" strokeDasharray="3 6"/>
        <path d="M70 79V49h31m667 0h31v30M70 436v31h31m667 0h31v-31"/>
      </g>
      <circle cx="475" cy="255" r="240" fill="url(#planetAura)"/>
      <circle cx="475" cy="255" r="191" fill="url(#planetBody)" stroke="url(#planetEdge)" strokeWidth="2"/>
      <g clipPath="url(#planetClip)">
        <path d="M266 194Q366 73 529 98M283 211Q398 101 560 117M290 236Q417 127 587 147M296 263Q458 146 601 172" stroke="#61e2e1" strokeWidth="8" opacity=".31" fill="none" filter="url(#mist)"/>
        <path d="M279 141Q394 66 534 97L613 159Q488 135 291 296Z" opacity=".38" filter="url(#planetTexture)"/>
        <path d="M313 235Q491 86 600 143L655 248Q510 170 313 330Z" opacity=".16" filter="url(#planetTexture)"/>
      </g>
      <path d="M288 219A191 191 0 0 1 554 81" fill="none" stroke="#79fff0" strokeWidth="1.5" opacity=".8" filter="url(#glow)"/>
      <path d="M105 432h667M106 105h65m544 286h57" fill="none" stroke="#9ab0bc" opacity=".20" strokeDasharray="2 5"/>
      <g className="ship-float">
        <path d="M38 411 216 364 245 377 49 455ZM70 467l167-80 25 15-168 76Z" fill="url(#engineBurn)" opacity=".68" filter="url(#mist)"/>
        <path d={skin} transform="translate(0 9)" fill="#060b12" stroke="#2c4b5a" strokeWidth="2"/>
        <path d={skin} fill="url(#plating)" stroke="#7d9aa4" strokeWidth="1.05"/>
        <path d={skin} fill="url(#panels)" opacity=".62"/>
        <path d="m125 364 101-72 79-12 71-42 58-12 85-59 119-18 80-51 41-10-91 90-130 57-67 80-62 15-64 36-83 3-42 35-53 3 13-30-63 22-31-5Z" fill="url(#deck)" stroke="#607e88" strokeWidth=".8"/>
        <path d="m252 346 87-59 102-39 87-56 51-11 42 3-91 46-58 63-95 34-66 35-58-1Z" fill="#293b47" stroke="#8a9fa2"/>
        <path d="m311 323 46-31 83-31 84-51 55-14-72 39-44 48-91 32-51 23-25 2Z" fill="#12212e" stroke="#597781"/>
        <path d="m384 292 77-34 72-43 14-1-53 36-34 32-68 24Z" fill="#2f606a" stroke="#69bfc6"/>
        <path d="m420 283 59-33 47-24-32 24-43 30Z" fill="#73eced" fillOpacity=".32" stroke="#53d6de" filter="url(#glow)"/>
        <path d="m179 347 47-35 48-8-26 25-22 9-16 17-34 7ZM267 378l45-30 40-6-32 33-33 4-20 17-17 3ZM571 225l63-33 57-18-34 29-39 13-47 32-29 3Z" fill="#111e2a" stroke="#789098" strokeWidth=".8"/>
        <path d="m187 351 35-14m46 51 37-20m275-132 62-35m-518 187 43-17m190-87 22-14m208-86 36-5m58-36 43-31" fill="none" stroke="#68f5ef" strokeWidth="1.7" filter="url(#glow)"/>
        <path className="thruster" d="m102 398 47-20 12 10-45 21ZM203 393l37-14 10 9-36 19ZM225 421l35-20 11 5-32 20Z" fill="#42eff7" stroke="#95fff8" filter="url(#glow)"/>
        <path d="m104 400-62 25 74-15m98-9-95 42 109-47m5 26-75 49 89-47" fill="none" stroke="#4aebfa" strokeWidth="2" opacity=".63" filter="url(#glow)"/>
        <path d="m229 293 12-8 64-9m168 12 22-13 30-41m-144 92 36-10m64 13 38-40m-161 72 55-21m-275 23 58-12m446-210 25-10" fill="none" stroke="#abc1c5" strokeOpacity=".6"/>
        <path d="m366 337 13-5m5-2 13-4m5-2 12-4m188-133 11-3m17-3 11-4m-393 203 10-6" stroke="#ffb265" strokeWidth="2.2" filter="url(#glow)"/>
        <path d="m398 252 14-7 5 2-14 8m-84 31 9-5m184-114 20-5m69 57 9-4" stroke="#ff5d72" strokeWidth="1.6"/>
        <path d="m373 328 10 6-9 5 7 8-13 7m-9-20 5 9-5 3m21 1 12 5" fill="none" stroke="#ed8062" strokeWidth="1.1"/>
        <g fill="#ff9361" className="thruster" filter="url(#glow)"><circle cx="380" cy="347" r="2"/><circle cx="386" cy="357" r="1.5"/><circle cx="397" cy="349" r="1"/><circle cx="400" cy="361" r="1.1"/></g>
        <text x="549" y="220" transform="rotate(-27 549 220)" fill="#c1d5d8" opacity=".68" style={{fontSize:9,letterSpacing:2}}>KESTREL</text>
      </g>
      <g fill="none" stroke="#69aeb9" strokeWidth=".8" opacity=".65"><path d="M643 223h36l26-26h80M276 338h-43l-22-22h-100"/><circle cx="643" cy="223" r="3"/><circle cx="276" cy="338" r="3"/></g>
      <g fill="#a3c3cc" style={{fontSize:10,letterSpacing:1.8}}><text x="701" y="187">USV KESTREL</text><text x="111" y="304">REACTOR CORE</text></g>
      <g fill="#6d939e" style={{fontSize:8,letterSpacing:1.4}}><text x="705" y="213">VESSEL ID 077</text><text x="111" y="331">THERMAL SPIKE</text></g>
    </svg>
    <div className="art-label"><Crosshair size={14}/> VISUAL CONTACT <span>077–A</span></div>
    <div className="art-caption"><Radio size={14}/><span>KEPLER-186f ORBIT</span><span className="art-coordinates">19H 54M / +43° 57′</span></div>
  </div>
}
