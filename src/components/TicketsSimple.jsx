import { useState } from 'react';

const T = {
  void:  '#0F0F0F', velvet: '#141210', stage: '#1A1814',
  shadow:'#3D3A35', smoke: '#6A665E',  mist:  '#9E9A90',
  ghost: '#EDEAE2', tung:  '#C9A96E', bordeaux:'#8B1C3A',
  mono:  "'JetBrains Mono', monospace",
  serif: "'Playfair Display', serif",
};

/* ── Barcode ── */
function Barcode({ value = 'LDG', h = 40, color = T.ghost }) {
  let s = value.split('').reduce((a, c) => ((a * 31 + c.charCodeAt(0)) & 0x7fffffff), 7);
  const rng = () => { s = ((s * 1664525 + 1013904223) >>> 0); return s / 0xffffffff; };
  const bars = []; let x = 0;
  for (let i = 0; x < 180; i++) {
    const w = Math.max(1, Math.round(1 + rng() * 3));
    if (i % 2 === 0) bars.push({ x, w });
    x += w;
  }
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${x} ${h}`} preserveAspectRatio="none" style={{ display:'block' }}>
      {bars.map((b, i) => <rect key={i} x={b.x} y={0} width={b.w} height={h} fill={color}/>)}
    </svg>
  );
}

/* ── Ticket SVG shape path (portrait, notches on left+right center) ── */
function ticketPath(W, H, cr, nr) {
  const ny = H / 2;
  return [
    `M ${cr} 0`, `H ${W - cr}`, `Q ${W} 0 ${W} ${cr}`,
    `V ${ny - nr}`,
    `A ${nr} ${nr} 0 0 0 ${W} ${ny + nr}`,   /* right concave notch */
    `V ${H - cr}`, `Q ${W} ${H} ${W - cr} ${H}`,
    `H ${cr}`, `Q 0 ${H} 0 ${H - cr}`,
    `V ${ny + nr}`,
    `A ${nr} ${nr} 0 0 0 0 ${ny - nr}`,       /* left concave notch */
    `V ${cr}`, `Q 0 0 ${cr} 0`, `Z`,
  ].join(' ');
}

/* ── Horizontal ticket path (notches top+bottom center) ── */
function ticketPathH(W, H, cr, nr) {
  const nx = W / 2;
  return [
    `M ${cr} 0`, `H ${nx - nr}`,
    `A ${nr} ${nr} 0 0 1 ${nx + nr} 0`,       /* top concave notch */
    `H ${W - cr}`, `Q ${W} 0 ${W} ${cr}`,
    `V ${H - cr}`, `Q ${W} ${H} ${W - cr} ${H}`,
    `H ${nx + nr}`,
    `A ${nr} ${nr} 0 0 1 ${nx - nr} ${H}`,    /* bottom concave notch */
    `H ${cr}`, `Q 0 ${H} 0 ${H - cr}`,
    `V ${cr}`, `Q 0 0 ${cr} 0`, `Z`,
  ].join(' ');
}

function CTA({ label = 'Comprar Entrada', bg = T.ghost, color = T.void }) {
  const [h, setH] = useState(false);
  return (
    <button onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ width:'100%', padding:'13px 0', background: h ? T.tung : bg, color: h ? T.void : color, fontFamily:T.mono, fontSize:'0.68rem', fontWeight:600, letterSpacing:'0.14em', textTransform:'uppercase', border:'none', cursor:'pointer', transition:'background 200ms, color 200ms', display:'block' }}>
      {label}
    </button>
  );
}

const ev = {
  mimus: { name:'Mimus', date:'21 MAY', dow:'JUE', time:'23:59', venue:'Sala Principal', age:'+21', num:'LDG-A2026-0021', image:'/referencia/mock-event-1.webp' },
  olimpo:{ name:'Olimpo', date:'22 MAY', dow:'VIE', time:'00:00', venue:'Sala Principal', age:'+25', num:'LDG-A2026-0022', image:'/referencia/mock-event-2.webp' },
  nacar: { name:'Nácar', date:'23 MAY', dow:'SÁB', time:'00:30', venue:'Sala Principal', age:'+18', num:'LDG-A2026-0023', image:'/referencia/mock-event-3.webp' },
};


/* ════════════════════════════════════════════════════════════
   A — OUTLINE ONLY
   The ticket shape IS the design. Pure stroke, no fill.
   Rendered as SVG with foreignObject for content. Ghost stroke
   on transparent card, text floats inside the silhouette.
   ════════════════════════════════════════════════════════════ */
export function TicketOutline() {
  const e = ev.mimus;
  const W = 260, H = 400, cr = 16, nr = 24;
  const d = ticketPath(W, H, cr, nr);
  const uid = 'oa';

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display:'block' }}>
        <defs>
          <clipPath id={uid}><path d={d}/></clipPath>
        </defs>

        {/* Very subtle inner bg */}
        <path d={d} fill="rgba(237,234,226,0.03)"/>

        {/* Ghost stroke outline — the main design element */}
        <path d={d} fill="none" stroke={T.ghost} strokeWidth="1" opacity="0.45"/>

        {/* Dashed perforation at midline */}
        <line x1={nr+6} y1={H/2} x2={W-nr-6} y2={H/2} stroke={T.ghost} strokeWidth="0.8" strokeDasharray="4 4" opacity="0.2"/>

        {/* ── Content via foreignObject ── */}
        <foreignObject x={0} y={0} width={W} height={H} clipPath={`url(#${uid})`}>
          <div xmlns="http://www.w3.org/1999/xhtml" style={{ width:'100%', height:'100%', boxSizing:'border-box', display:'flex', flexDirection:'column', justifyContent:'space-between', padding:`${cr+12}px ${cr+8}px ${cr+8}px` }}>
            {/* Top */}
            <div>
              <p style={{ fontFamily:T.mono, fontSize:'0.44rem', letterSpacing:'0.2em', textTransform:'uppercase', color:`rgba(237,234,226,0.3)`, margin:'0 0 16px' }}>Luz de Gas · Barcelona</p>
              <p style={{ fontFamily:T.serif, fontSize:'2.8rem', fontWeight:400, color:`rgba(237,234,226,0.65)`, margin:0, lineHeight:0.9, letterSpacing:'-0.02em' }}>{e.name}</p>
            </div>
            {/* Bottom */}
            <div>
              <p style={{ fontFamily:T.mono, fontSize:'0.48rem', letterSpacing:'0.1em', color:`rgba(237,234,226,0.25)`, margin:'0 0 4px' }}>{e.dow} · {e.date} · 2026</p>
              <p style={{ fontFamily:T.mono, fontSize:'0.55rem', color:`rgba(237,234,226,0.4)`, margin:'0 0 12px', letterSpacing:'0.06em' }}>{e.time} · {e.venue}</p>
              <Barcode value={e.num} h={28} color="rgba(237,234,226,0.18)"/>
            </div>
          </div>
        </foreignObject>
      </svg>
      <CTA bg={T.void} color={T.ghost}/>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   B — MODERN
   One idea per zone. Big date as graphic element on the left.
   Artist name right. Bottom CTA. Nothing else.
   Notches via radial-gradient. No image, no barcode visible.
   ════════════════════════════════════════════════════════════ */
export function TicketModern() {
  const e = ev.olimpo;
  const nr = 22, bg = T.stage;

  const notchCSS = `
    radial-gradient(circle at 0 50%, ${T.velvet} ${nr}px, ${bg} ${nr}px) left center / ${nr*2}px 100% no-repeat,
    radial-gradient(circle at 100% 50%, ${T.velvet} ${nr}px, ${bg} ${nr}px) right center / ${nr*2}px 100% no-repeat,
    ${bg}
  `;

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
      <div style={{ background:notchCSS, border:`1px solid ${T.shadow}`, overflow:'hidden' }}>

        {/* Tungsten accent bar at very top */}
        <div style={{ height:3, background:T.tung }}/>

        {/* Main content — big split */}
        <div style={{ display:'flex', minHeight:280 }}>
          {/* Left: huge date number */}
          <div style={{ width:'38%', flexShrink:0, borderRight:`1px solid ${T.shadow}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'24px 0', gap:0 }}>
            <p style={{ fontFamily:T.serif, fontSize:'3.8rem', fontWeight:400, color:T.ghost, margin:0, lineHeight:0.85 }}>{e.date.split(' ')[0]}</p>
            <p style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.2em', textTransform:'uppercase', color:T.tung, margin:'6px 0 0' }}>{e.date.split(' ')[1]}</p>
            <p style={{ fontFamily:T.mono, fontSize:'0.44rem', letterSpacing:'0.1em', color:T.smoke, margin:'4px 0 0' }}>{e.dow}</p>
          </div>

          {/* Right: event info */}
          <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'20px 18px' }}>
            <div>
              <p style={{ fontFamily:T.mono, fontSize:'0.42rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 10px' }}>Entrada · {e.age}</p>
              <h2 style={{ fontFamily:T.serif, fontSize:'1.6rem', fontWeight:400, color:T.ghost, margin:'0 0 4px', lineHeight:1.05 }}>{e.name}</h2>
              <p style={{ fontFamily:T.mono, fontSize:'0.48rem', letterSpacing:'0.08em', color:T.mist, margin:0 }}>{e.venue}</p>
            </div>
            <div>
              <p style={{ fontFamily:T.mono, fontSize:'0.42rem', letterSpacing:'0.12em', textTransform:'uppercase', color:T.smoke, margin:'0 0 3px' }}>Horario</p>
              <p style={{ fontFamily:T.mono, fontSize:'0.72rem', color:T.tung, margin:0, letterSpacing:'0.04em' }}>{e.time}</p>
            </div>
          </div>
        </div>

        {/* Perforation divider */}
        <div style={{ borderTop:`1px dashed ${T.shadow}`, margin:'0 20px' }}/>

        {/* Bottom strip */}
        <div style={{ padding:'12px 20px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <p style={{ fontFamily:T.mono, fontSize:'0.4rem', letterSpacing:'0.08em', color:T.shadow, margin:0 }}>{e.num}</p>
          <p style={{ fontFamily:T.mono, fontSize:'0.4rem', letterSpacing:'0.1em', textTransform:'uppercase', color:T.shadow, margin:0 }}>1 persona</p>
        </div>
      </div>
      <CTA bg={T.tung} color={T.void}/>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   C — CLASSIC (exaggerated ticket shape)
   Horizontal. Notches top + bottom, very large (34px).
   Stub left. The SHAPE is unmistakably a ticket.
   Only the essentials: name, date, time, barcode.
   ════════════════════════════════════════════════════════════ */
export function TicketClassic() {
  const e = ev.nacar;
  const W = 520, H = 200, cr = 14, nr = 34; /* large notches */
  const d = ticketPathH(W, H, cr, nr);
  const uid = 'ca';

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display:'block' }}>
        <defs>
          <clipPath id={uid}><path d={d}/></clipPath>
        </defs>

        {/* Card fill */}
        <path d={d} fill={T.stage} clipPath={`url(#${uid})`}/>
        <path d={d} fill="none" stroke={T.shadow} strokeWidth="1"/>

        {/* Vertical stub divider at 32% */}
        <line x1={W*0.30} y1={cr+4} x2={W*0.30} y2={H-cr-4} stroke={T.shadow} strokeWidth="1" strokeDasharray="4 3"/>
        {/* Punch holes at stub divider */}
        <circle cx={W*0.30} cy={0} r={nr*0.6} fill={T.velvet}/>
        <circle cx={W*0.30} cy={H} r={nr*0.6} fill={T.velvet}/>

        {/* ── foreignObject for content ── */}
        <foreignObject x={0} y={0} width={W} height={H} clipPath={`url(#${uid})`}>
          <div xmlns="http://www.w3.org/1999/xhtml" style={{ width:'100%', height:'100%', boxSizing:'border-box', display:'flex' }}>

            {/* Stub */}
            <div style={{ width:'30%', flexShrink:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'16px 12px', gap:4 }}>
              <p style={{ fontFamily:T.serif, fontSize:'1.4rem', fontWeight:400, color:T.ghost, writingMode:'vertical-rl', transform:'rotate(180deg)', margin:0, lineHeight:1, letterSpacing:'0.04em' }}>{e.name}</p>
              <p style={{ fontFamily:T.mono, fontSize:'0.42rem', letterSpacing:'0.12em', textTransform:'uppercase', color:T.smoke, writingMode:'vertical-rl', transform:'rotate(180deg)', margin:0 }}>{e.dow} · {e.date} · 2026</p>
            </div>

            {/* Main */}
            <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'space-between', padding:'16px 18px 14px' }}>
              {/* Top row */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                <div>
                  <p style={{ fontFamily:T.mono, fontSize:'0.42rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 4px' }}>Luz de Gas · Sala Principal</p>
                  <h2 style={{ fontFamily:T.serif, fontSize:'1.5rem', fontWeight:400, color:T.ghost, margin:0, lineHeight:1 }}>{e.name}</h2>
                </div>
                {/* Date badge */}
                <div style={{ textAlign:'center', flexShrink:0, marginLeft:12 }}>
                  <p style={{ fontFamily:T.serif, fontSize:'1.8rem', fontWeight:400, color:T.tung, margin:0, lineHeight:0.9 }}>{e.date.split(' ')[0]}</p>
                  <p style={{ fontFamily:T.mono, fontSize:'0.42rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'2px 0 0' }}>{e.date.split(' ')[1]} 2026</p>
                </div>
              </div>

              {/* Bottom: time + barcode */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', gap:16 }}>
                <div>
                  <p style={{ fontFamily:T.mono, fontSize:'0.4rem', letterSpacing:'0.12em', textTransform:'uppercase', color:T.smoke, margin:'0 0 2px' }}>Hora apertura</p>
                  <p style={{ fontFamily:T.mono, fontSize:'0.72rem', color:T.tung, margin:0, letterSpacing:'0.04em' }}>{e.time}</p>
                </div>
                <div style={{ flex:1, maxWidth:180 }}>
                  <Barcode value={e.num} h={34} color={T.ghost}/>
                  <p style={{ fontFamily:T.mono, fontSize:'0.36rem', color:T.smoke, margin:'2px 0 0', textAlign:'center', letterSpacing:'0.06em' }}>{e.num}</p>
                </div>
              </div>
            </div>
          </div>
        </foreignObject>
      </svg>
      <CTA bg={T.ghost} color={T.void}/>
    </div>
  );
}


/* ── Root ── */
const meta = { fontFamily:"'JetBrains Mono',monospace", fontSize:'0.48rem', letterSpacing:'0.14em', textTransform:'uppercase', color:'#3D3A35', margin:'0 0 10px' };

export default function TicketsSimple() {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:40 }}>
      {/* Portrait pair */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:32, alignItems:'start' }}>
        <div><p style={meta}>A · Outline — solo la forma</p><TicketOutline/></div>
        <div><p style={meta}>B · Modern — fecha como elemento gráfico</p><TicketModern/></div>
      </div>
      {/* Horizontal classic */}
      <div><p style={meta}>C · Classic — forma exagerada, corte muy marcado</p><TicketClassic/></div>
    </div>
  );
}
