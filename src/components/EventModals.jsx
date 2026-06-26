import { useState, useEffect, useRef } from 'react';

/* ── Design tokens ── */
const T = {
  void:    '#0F0F0F',
  velvet:  '#141210',
  stage:   '#1A1814',
  curtain: '#23201B',
  shadow:  '#3D3A35',
  smoke:   '#6A665E',
  mist:    '#9E9A90',
  ghost:   '#EDEAE2',
  tung:    '#C9A96E',
  mono:    "'JetBrains Mono', monospace",
  serif:   "'Playfair Display', serif",
};

/* ── Event data ── */
const EVENTS = [
  {
    id: 'mimus', variant: 'classic',
    label: 'JUE · 21 MAY', date: 'JUE · 21 MAY 2026',
    title: 'Mimus', venue: 'Sala Principal',
    timeFrom: '23:59', timeTo: '05:00', age: '+21',
    image: '/referencia/mock-event-1.webp',
    lineup: [{ name: 'MIMUS', sub: 'Sala Principal' }, { name: 'DJ RESIDENT', sub: 'Sala B' }],
    about: [
      'Una noche de techno puro en la sala más icónica de Barcelona. MIMUS regresa a Luz de Gas para una sesión sin concesiones que llevará el sonido al límite.',
      'Espera un recorrido por los territorios más profundos del techno minimal y el acid.',
    ],
    details: [['Ubicación','Luz de Gas · C/ Muntaner 246'],['Fecha','Jueves 21 de Mayo de 2026'],['Horario','23:59 — 05:00'],['Edad','+21']],
  },
  {
    id: 'nacar', variant: 'classic',
    label: 'SÁB · 23 MAY', date: 'SÁB · 23 MAY 2026',
    title: 'Nácar', venue: 'Sala Principal',
    timeFrom: '00:30', timeTo: '06:00', age: '+18',
    image: '/referencia/mock-event-3.webp',
    lineup: [{ name: 'NÁCAR', sub: 'Sala Principal' }, { name: 'INVITADA ESPECIAL', sub: 'Sala Principal' }, { name: 'ABRIDOR', sub: 'Sala B' }],
    about: [
      'NÁCAR trae su universo sonoro único a Luz de Gas en una noche que promete redefinir los límites del house más profundo.',
      'Un set exclusivo diseñado para la acústica de la Sala Principal. Una oportunidad única de vivir una experiencia sonora íntima.',
    ],
    details: [['Ubicación','Luz de Gas · C/ Muntaner 246'],['Fecha','Sábado 23 de Mayo de 2026'],['Horario','00:30 — 06:00'],['Edad','+18']],
  },
  {
    id: 'olimpo', variant: 'modern',
    label: 'VIE · 22 MAY', date: 'VIE · 22 MAY 2026',
    title: 'Olimpo', venue: 'Sala Principal',
    timeFrom: '00:00', timeTo: '06:00', age: '+25', genre: 'House · Electronic',
    image: '/referencia/mock-event-2.webp',
    lineup: [{ name: 'OLIMPO', sub: 'Sala Principal' }, { name: 'SPECIAL B2B', sub: 'Sala Principal' }, { name: 'RESIDENT', sub: 'Sala B' }],
    about: [
      'La cima del club. OLIMPO es el encuentro de los sonidos más refinados de la escena house con el escenario más poderoso de Barcelona.',
      'Un recorrido de six horas a través del house, el deep y la electrónica de vanguardia. La sala, el sonido y el momento se alinean.',
    ],
    details: [['Ubicación','Luz de Gas · C/ Muntaner 246'],['Fecha','Viernes 22 de Mayo de 2026'],['Horario','00:00 — 06:00'],['Edad','+25'],['Dress code','Sin ropa de playa']],
  },
  {
    id: 'tardet', variant: 'calendar',
    label: 'SÁB · 23 MAY', date: 'SÁB · 23 MAY 2026',
    title: 'Tardet Closing', venue: 'Sala B',
    timeFrom: '18:00', timeTo: '23:30', age: '+18', genre: 'Pop · Dance',
    image: '/referencia/mock-event-4.webp',
    calYear: 2026, calMonth: 4, calDay: 23,
    calEvents: { 21: 'Mimus', 22: 'Olimpo', 23: 'Tardet Closing' },
    lineup: [{ name: 'TARDET', sub: 'Sala B' }, { name: 'INVITADOS', sub: 'Sala B' }],
    about: [
      'El Tardet Closing pone el broche de oro a la temporada en Sala B. Una tarde-noche de pop y dance que celebra meses de música en vivo.',
      'Acceso anticipado recomendado. Sala B: 300 personas, Funktion-One, escenario modular.',
    ],
    details: [['Ubicación','Sala B · C/ Muntaner 246'],['Fecha','Sábado 23 de Mayo 2026'],['Horario','18:00 — 23:30'],['Edad','+18'],['Tipo','Tardet / Sesión vespertina']],
  },
];

/* ── Helpers ── */
async function fetchAsB64(src) {
  const res = await fetch(src);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

async function buildModalSVG(el) {
  const er = el.getBoundingClientRect();
  const W = er.width, H = er.height, ox = er.left, oy = er.top;
  const fx  = v => +v.toFixed(2);
  const rel = r => ({ x: fx(r.left-ox), y: fx(r.top-oy), w: fx(r.width), h: fx(r.height) });
  const xe  = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const nc  = c => !c || c === 'rgba(0, 0, 0, 0)';

  const modalBg = window.getComputedStyle(el).backgroundColor || T.stage;
  const defs = [], parts = [];
  parts.push(`<rect width="${fx(W)}" height="${fx(H)}" fill="${modalBg}"/>`);

  /* Embed hero image as base64 */
  const imgEl = el.querySelector('img');
  if (imgEl?.src) {
    try {
      const b64 = await fetchAsB64(imgEl.src);
      const hw = imgEl.parentElement;
      const hr = hw ? rel(hw.getBoundingClientRect()) : { x:0,y:0,w:W,h:W*7/16 };
      defs.push(`<clipPath id="hc"><rect x="${hr.x}" y="${hr.y}" width="${hr.w}" height="${hr.h}"/></clipPath>`);
      parts.push(`<image x="${hr.x}" y="${hr.y}" width="${hr.w}" height="${hr.h}" href="${b64}" preserveAspectRatio="xMidYMid slice" clip-path="url(#hc)"/>`);
      /* Detect gradient from overlay sibling */
      defs.push(`<linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#090807" stop-opacity="0.22"/><stop offset="30%" stop-color="#090807" stop-opacity="0"/><stop offset="100%" stop-color="#090807" stop-opacity="0.72"/></linearGradient>`);
      parts.push(`<rect x="${hr.x}" y="${hr.y}" width="${hr.w}" height="${hr.h}" fill="url(#hg)"/>`);
    } catch (_) {}
  }

  /* Walk DOM → emit shapes + text */
  const skip = new Set(['IMG','BUTTON','SVG','PATH','SCRIPT','STYLE','CANVAS']);
  function walk(node) {
    if (!node?.tagName) return;
    const tag = node.tagName.toUpperCase();
    if (skip.has(tag) || node.dataset?.figmaBtn !== undefined) return;
    const cs = window.getComputedStyle(node);
    const nr = node.getBoundingClientRect();
    if (nr.width < 1 || nr.height < 1) return;
    const r = rel(nr);

    const bg = cs.backgroundColor;
    if (!nc(bg) && node !== el) {
      const rx = Math.max(parseFloat(cs.borderTopLeftRadius)||0, parseFloat(cs.borderTopRightRadius)||0,
        parseFloat(cs.borderBottomRightRadius)||0, parseFloat(cs.borderBottomLeftRadius)||0);
      const bw = parseFloat(cs.borderTopWidth)||0;
      const bc = !nc(cs.borderTopColor) && cs.borderTopStyle !== 'none' ? ` stroke="${cs.borderTopColor}" stroke-width="${bw}"` : '';
      parts.push(`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${bg}"${rx?` rx="${rx}"`:''}${bc}/>`);
    }

    /* Standalone border-top line (dividers) */
    const bw = parseFloat(cs.borderTopWidth)||0;
    if (bw>0 && cs.borderTopStyle!=='none' && !nc(cs.borderTopColor) && nc(bg)) {
      parts.push(`<line x1="${r.x}" y1="${r.y}" x2="${fx(r.x+r.w)}" y2="${r.y}" stroke="${cs.borderTopColor}" stroke-width="${bw}"/>`);
    }

    let txt = '';
    for (let i=0; i<node.childNodes.length; i++) if (node.childNodes[i].nodeType===3) txt+=node.childNodes[i].textContent;
    txt = txt.trim();
    if (txt) {
      const fs=parseFloat(cs.fontSize), ls=parseFloat(cs.letterSpacing)||0;
      const fw=cs.fontWeight, fi=cs.fontStyle;
      const ff=cs.fontFamily.split(',')[0].replace(/['"]/g,'').trim();
      const color=cs.color, tt=cs.textTransform;
      if (tt==='uppercase') txt=txt.toUpperCase();
      else if (tt==='lowercase') txt=txt.toLowerCase();
      const ty=fx(r.y+r.h/2+fs*0.36);
      const tx=fx(r.x+(parseFloat(cs.paddingLeft)||0));
      parts.push(`<text x="${tx}" y="${ty}" font-family="${xe(ff)}" font-size="${fs}" font-weight="${fw}"${fi==='italic'?' font-style="italic"':''} fill="${color}" letter-spacing="${ls}">${xe(txt)}</text>`);
    }
    Array.from(node.children).forEach(walk);
  }
  Array.from(el.children).forEach(walk);

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${fx(W)} ${fx(H)}" width="${fx(W)}" height="${fx(H)}"><defs>${defs.join('')}</defs>${parts.join('')}</svg>`;
}

/* ── Shared hook ── */
function useFigmaCopy(ref) {
  const [state, setState] = useState('idle');
  const copy = async () => {
    if (!ref.current || state === 'copying') return;
    setState('copying');
    try {
      const svg = await buildModalSVG(ref.current);
      await navigator.clipboard.writeText(svg);
      setState('done');
    } catch (e) {
      console.error('[FigmaCopy]', e);
      setState('error');
    }
    setTimeout(() => setState('idle'), 2200);
  };
  const label = { idle:'SVG', copying:'…', done:'Copiado', error:'Error' }[state];
  const color = state==='done' ? T.tung : state==='error' ? '#C05' : T.ghost;
  const border = state!=='idle' ? color : 'rgba(237,234,226,0.18)';
  return { copy, state, label, color, border };
}

/* ── Shared micro-components ── */
function ChevronRight() {
  return (
    <svg width="13" height="13" viewBox="0 0 32 32" aria-hidden="true" style={{ flexShrink:0 }}>
      <path d="M22 16L12 26l-1.4-1.4 8.6-8.6-8.6-8.6L12 6z" fill="currentColor"/>
    </svg>
  );
}

function CopyBtn({ hook, style = {} }) {
  return (
    <button data-figma-btn aria-label="Copiar SVG para Figma"
      onClick={e => { e.stopPropagation(); hook.copy(); }}
      style={{
        height:34, paddingInline:12,
        background:'rgba(15,15,15,0.68)', border:`1px solid ${hook.border}`,
        color:hook.color, fontFamily:T.mono, fontSize:'0.52rem', fontWeight:500,
        letterSpacing:'0.12em', textTransform:'uppercase',
        cursor: hook.state==='copying' ? 'wait' : 'pointer',
        display:'flex', alignItems:'center', gap:7,
        backdropFilter:'blur(6px)', transition:'border-color 200ms,color 200ms',
        ...style,
      }}
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="1"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
      </svg>
      {hook.label}
    </button>
  );
}

const overlayStyle = {
  position:'fixed', inset:0, zIndex:9000,
  background:'rgba(9,8,7,0.92)', backdropFilter:'blur(14px)',
  display:'flex', alignItems:'center', justifyContent:'center',
  padding:'clamp(12px,3vw,36px)',
};

const closeBtnStyle = {
  width:34, height:34, background:'rgba(15,15,15,0.68)',
  border:'1px solid rgba(237,234,226,0.18)', color:T.ghost,
  fontSize:'1.15rem', lineHeight:1, cursor:'pointer',
  display:'flex', alignItems:'center', justifyContent:'center',
  backdropFilter:'blur(6px)', fontFamily:T.mono,
};


/* ══════════════════════════════════════════════════════════
   MODAL 1 — Classic (hero-top image)
   ══════════════════════════════════════════════════════════ */
function ClassicModal({ ev, onClose }) {
  const ref = useRef(null);
  const figma = useFigmaCopy(ref);
  return (
    <div role="dialog" aria-modal="true" onClick={onClose} style={overlayStyle}>
      <div ref={ref} onClick={e=>e.stopPropagation()} style={{
        position:'relative', width:'100%', maxWidth:1080, maxHeight:'90vh', overflowY:'auto',
        background:T.stage, border:`1px solid ${T.curtain}`,
        scrollbarWidth:'thin', scrollbarColor:`${T.shadow} ${T.stage}`,
      }}>
        <div style={{ position:'relative', aspectRatio:'16/7', overflow:'hidden' }}>
          <img src={ev.image} alt={ev.title} loading="eager" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
          <div style={{ position:'absolute', inset:0, pointerEvents:'none', background:'linear-gradient(to bottom,rgba(9,8,7,0.22) 0%,transparent 30%,rgba(9,8,7,0.72) 100%)' }}/>
          <button aria-label="Cerrar" onClick={onClose} style={{ ...closeBtnStyle, position:'absolute', top:18, left:18 }}>×</button>
          <CopyBtn hook={figma} style={{ position:'absolute', top:18, right:18 }}/>
          <div style={{ position:'absolute', bottom:0, left:0, right:0, display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:20, padding:'24px 28px' }}>
            <div>
              <p style={{ fontFamily:T.mono, fontSize:'0.58rem', letterSpacing:'0.16em', textTransform:'uppercase', color:'rgba(237,234,226,0.52)', margin:'0 0 8px' }}>{ev.date}</p>
              <h2 style={{ fontFamily:T.serif, fontSize:'clamp(1.8rem,5vw,3.2rem)', fontWeight:400, color:T.ghost, lineHeight:0.95, margin:0 }}>{ev.title}</h2>
            </div>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:10, flexShrink:0 }}>
              <p style={{ fontFamily:T.mono, fontSize:'0.58rem', letterSpacing:'0.12em', textTransform:'uppercase', color:'rgba(237,234,226,0.52)', margin:0 }}>Desde {ev.timeFrom}</p>
              <a href="#" style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', padding:'10px 22px', background:T.ghost, color:T.void, fontFamily:T.mono, fontSize:'0.62rem', fontWeight:600, letterSpacing:'0.14em', textTransform:'uppercase', textDecoration:'none' }}>Comprar Entradas</a>
              <a href="#" style={{ fontFamily:T.mono, fontSize:'0.56rem', letterSpacing:'0.12em', textTransform:'uppercase', color:T.mist, textDecoration:'none' }}>Reservar Mesa ›</a>
            </div>
          </div>
        </div>
        <div style={{ display:'flex', gap:'8%', flexWrap:'wrap', padding:'clamp(24px,4vw,40px) clamp(20px,4vw,32px) clamp(32px,5vw,52px)' }}>
          <div style={{ flexShrink:0, minWidth:200 }}>
            <p style={{ fontFamily:T.mono, fontSize:'0.55rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 14px' }}>Lineup</p>
            <span style={{ display:'inline-block', fontFamily:T.mono, fontSize:'0.52rem', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', color:T.void, background:T.ghost, padding:'3px 8px 4px', marginBottom:16 }}>{ev.venue}</span>
            <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
              {ev.lineup.map((a,i) => (
                <a key={i} href="#" style={{ display:'inline-flex', alignItems:'center', gap:6, fontFamily:T.serif, fontSize:'clamp(1.3rem,2.4vw,1.8rem)', fontWeight:400, textTransform:'uppercase', color:T.ghost, textDecoration:'none', lineHeight:1.2 }}>{a.name}<ChevronRight/></a>
              ))}
            </div>
          </div>
          <div style={{ flex:1, minWidth:260, maxWidth:560 }}>
            <p style={{ fontFamily:T.mono, fontSize:'0.55rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 14px' }}>Sobre el evento</p>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {ev.about.map((p,i) => <p key={i} style={{ fontFamily:T.serif, fontSize:'1rem', lineHeight:1.72, color:T.mist, margin:0 }}>{p}</p>)}
              <div style={{ marginTop:16, borderTop:`1px solid ${T.shadow}`, paddingTop:20 }}>
                <p style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.14em', textTransform:'uppercase', color:T.smoke, margin:'0 0 12px' }}>Información</p>
                <dl style={{ margin:0, display:'flex', flexDirection:'column', gap:7 }}>
                  {ev.details.map(([l,v],i) => (
                    <div key={i} style={{ display:'flex', gap:16 }}>
                      <dt style={{ fontFamily:T.mono, fontSize:'0.56rem', letterSpacing:'0.08em', textTransform:'uppercase', color:T.smoke, minWidth:100, flexShrink:0, margin:0 }}>{l}</dt>
                      <dd style={{ fontFamily:T.mono, fontSize:'0.56rem', letterSpacing:'0.06em', color:T.mist, margin:0 }}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


/* ══════════════════════════════════════════════════════════
   MODAL 2 — Modern (split: image left, content right)
   ══════════════════════════════════════════════════════════ */
function ModernModal({ ev, onClose }) {
  const ref = useRef(null);
  const figma = useFigmaCopy(ref);
  return (
    <div role="dialog" aria-modal="true" onClick={onClose} style={overlayStyle}>
      <div ref={ref} onClick={e=>e.stopPropagation()} style={{
        display:'flex', width:'100%', maxWidth:1100,
        height:'min(90vh,720px)',
        background:T.void, border:`1px solid ${T.curtain}`,
      }}>
        {/* ── Left: full-height image ── */}
        <div style={{ position:'relative', width:'42%', flexShrink:0, overflow:'hidden' }}>
          <img src={ev.image} alt={ev.title} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,rgba(9,8,7,0.88) 0%,rgba(9,8,7,0.1) 60%,transparent 100%)', pointerEvents:'none' }}/>
          <div style={{ position:'absolute', bottom:28, left:24, right:24 }}>
            <p style={{ fontFamily:T.mono, fontSize:'0.55rem', letterSpacing:'0.16em', textTransform:'uppercase', color:'rgba(237,234,226,0.5)', margin:'0 0 8px' }}>{ev.date}</p>
            <h2 style={{ fontFamily:T.serif, fontSize:'clamp(2rem,4vw,2.8rem)', fontWeight:400, fontStyle:'italic', color:T.ghost, lineHeight:0.95, margin:0 }}>{ev.title}</h2>
            <p style={{ fontFamily:T.mono, fontSize:'0.55rem', letterSpacing:'0.1em', textTransform:'uppercase', color:T.tung, margin:'10px 0 0' }}>{ev.genre}</p>
          </div>
        </div>

        {/* ── Right: scrollable content ── */}
        <div style={{ flex:1, overflow:'hidden auto', display:'flex', flexDirection:'column',
          scrollbarWidth:'thin', scrollbarColor:`${T.shadow} ${T.void}` }}>
          {/* Top bar */}
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px 28px', borderBottom:`1px solid ${T.curtain}`, flexShrink:0 }}>
            <div style={{ display:'flex', gap:8 }}>
              <span style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.1em', textTransform:'uppercase', color:T.void, background:T.tung, padding:'3px 8px 4px' }}>{ev.venue}</span>
              <span style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.1em', textTransform:'uppercase', color:T.ghost, background:T.curtain, padding:'3px 8px 4px', border:`1px solid ${T.shadow}` }}>{ev.age}</span>
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <CopyBtn hook={figma}/>
              <button onClick={onClose} style={closeBtnStyle}>×</button>
            </div>
          </div>

          <div style={{ padding:'28px 28px 40px', display:'flex', flexDirection:'column', gap:28 }}>
            {/* Time strip */}
            <div style={{ display:'flex', gap:24, paddingBottom:20, borderBottom:`1px solid ${T.shadow}` }}>
              {[['Horario',`${ev.timeFrom} — ${ev.timeTo}`],['Sala',ev.venue],['Edad',ev.age]].map(([l,v]) => (
                <div key={l}>
                  <p style={{ fontFamily:T.mono, fontSize:'0.48rem', letterSpacing:'0.14em', textTransform:'uppercase', color:T.smoke, margin:'0 0 4px' }}>{l}</p>
                  <p style={{ fontFamily:T.mono, fontSize:'0.72rem', letterSpacing:'0.06em', color:T.ghost, margin:0 }}>{v}</p>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div style={{ display:'flex', gap:10 }}>
              <a href="#" style={{ flex:1, display:'inline-flex', alignItems:'center', justifyContent:'center', padding:'14px 0', background:T.tung, color:T.void, fontFamily:T.mono, fontSize:'0.62rem', fontWeight:600, letterSpacing:'0.14em', textTransform:'uppercase', textDecoration:'none' }}>Comprar Entradas</a>
              <a href="#" style={{ flex:1, display:'inline-flex', alignItems:'center', justifyContent:'center', padding:'14px 0', background:'transparent', color:T.ghost, fontFamily:T.mono, fontSize:'0.62rem', fontWeight:500, letterSpacing:'0.14em', textTransform:'uppercase', textDecoration:'none', border:`1px solid ${T.shadow}` }}>Reservar Mesa</a>
            </div>

            {/* Lineup */}
            <div>
              <p style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 12px' }}>Lineup</p>
              <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
                {ev.lineup.map((a,i) => (
                  <a key={i} href="#" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', fontFamily:T.serif, fontSize:'clamp(1.2rem,2.2vw,1.6rem)', fontWeight:400, textTransform:'uppercase', color:T.ghost, textDecoration:'none', lineHeight:1.2, paddingBlock:10, borderBottom:`1px solid ${T.curtain}` }}>
                    {a.name}
                    <span style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ fontFamily:T.mono, fontSize:'0.48rem', letterSpacing:'0.1em', textTransform:'uppercase', color:T.smoke }}>{a.sub}</span>
                      <ChevronRight/>
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* About */}
            <div>
              <p style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 12px' }}>Sobre el evento</p>
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {ev.about.map((p,i) => <p key={i} style={{ fontFamily:T.serif, fontSize:'0.95rem', lineHeight:1.7, color:T.mist, margin:0 }}>{p}</p>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


/* ══════════════════════════════════════════════════════════
   MODAL 3 — Calendar (mini month calendar + event detail)
   ══════════════════════════════════════════════════════════ */
function MiniCalendar({ year, month, events = {}, primaryDay }) {
  const firstDow = new Date(year, month, 1).getDay();
  const startOffset = (firstDow + 6) % 7; // Mon=0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = new Date(year, month, 1).toLocaleString('es-ES', { month: 'long', year: 'numeric' });
  const cells = [...Array(startOffset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const eventDays = Object.keys(events).map(Number);

  return (
    <div>
      <p style={{ fontFamily:T.mono, fontSize:'0.6rem', letterSpacing:'0.12em', textTransform:'uppercase', color:T.ghost, margin:'0 0 12px', textAlign:'center' }}>{monthName}</p>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:'2px 0', textAlign:'center' }}>
        {['L','M','X','J','V','S','D'].map(d => (
          <div key={d} style={{ fontFamily:T.mono, fontSize:'0.46rem', letterSpacing:'0.1em', color:T.smoke, paddingBottom:6 }}>{d}</div>
        ))}
        {cells.map((d, i) => {
          const isEvent = d && eventDays.includes(d);
          const isPrimary = d === primaryDay;
          return (
            <div key={i} style={{
              fontFamily:T.mono, fontSize:'0.58rem', padding:'5px 2px',
              color: !d ? 'transparent' : isPrimary ? T.void : isEvent ? T.tung : T.mist,
              background: isPrimary ? T.tung : 'transparent',
              fontWeight: isEvent ? '600' : '400',
              borderRadius: 2,
              outline: isEvent && !isPrimary ? `1px solid ${T.tung}` : 'none',
              outlineOffset: -1,
              cursor: isEvent ? 'pointer' : 'default',
            }}>{d || ''}</div>
          );
        })}
      </div>
      {/* Legend */}
      <div style={{ marginTop:14, borderTop:`1px solid ${T.curtain}`, paddingTop:12, display:'flex', flexDirection:'column', gap:5 }}>
        {Object.entries(events).map(([day, name]) => (
          <div key={day} style={{ display:'flex', gap:8, alignItems:'center' }}>
            <span style={{ width:16, height:16, display:'inline-flex', alignItems:'center', justifyContent:'center', background: Number(day)===primaryDay ? T.tung : 'transparent', border:`1px solid ${T.tung}`, borderRadius:2, fontFamily:T.mono, fontSize:'0.46rem', color: Number(day)===primaryDay ? T.void : T.tung, flexShrink:0 }}>{day}</span>
            <span style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.06em', color:T.mist }}>{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CalendarModal({ ev, onClose }) {
  const ref = useRef(null);
  const figma = useFigmaCopy(ref);
  return (
    <div role="dialog" aria-modal="true" onClick={onClose} style={overlayStyle}>
      <div ref={ref} onClick={e=>e.stopPropagation()} style={{
        width:'100%', maxWidth:960, maxHeight:'90vh', overflowY:'auto',
        background:T.stage, border:`1px solid ${T.curtain}`,
        scrollbarWidth:'thin', scrollbarColor:`${T.shadow} ${T.stage}`,
      }}>
        {/* ── Compact hero strip ── */}
        <div style={{ position:'relative', aspectRatio:'16/5', overflow:'hidden' }}>
          <img src={ev.image} alt={ev.title} loading="eager" style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}/>
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom,rgba(9,8,7,0.1) 0%,rgba(9,8,7,0.78) 100%)', pointerEvents:'none' }}/>
          <button aria-label="Cerrar" onClick={onClose} style={{ ...closeBtnStyle, position:'absolute', top:14, left:14 }}>×</button>
          <CopyBtn hook={figma} style={{ position:'absolute', top:14, right:14 }}/>
          <div style={{ position:'absolute', bottom:0, left:0, right:0, display:'flex', justifyContent:'space-between', alignItems:'flex-end', padding:'16px 24px' }}>
            <div>
              <p style={{ fontFamily:T.mono, fontSize:'0.55rem', letterSpacing:'0.16em', textTransform:'uppercase', color:'rgba(237,234,226,0.5)', margin:'0 0 6px' }}>{ev.date}</p>
              <h2 style={{ fontFamily:T.serif, fontSize:'clamp(1.4rem,3.5vw,2.4rem)', fontWeight:400, color:T.ghost, lineHeight:0.95, margin:0 }}>{ev.title}</h2>
            </div>
            <a href="#" style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', padding:'10px 20px', background:T.ghost, color:T.void, fontFamily:T.mono, fontSize:'0.6rem', fontWeight:600, letterSpacing:'0.14em', textTransform:'uppercase', textDecoration:'none', flexShrink:0 }}>Comprar Entradas</a>
          </div>
        </div>

        {/* ── Two-column content ── */}
        <div style={{ display:'flex', gap:'6%', padding:'32px 28px 48px', flexWrap:'wrap' }}>
          {/* Left: calendar + details */}
          <div style={{ flexShrink:0, width:220 }}>
            <p style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 14px' }}>Fechas</p>
            <div style={{ background:T.velvet, border:`1px solid ${T.shadow}`, padding:'16px 14px', marginBottom:20 }}>
              <MiniCalendar year={ev.calYear} month={ev.calMonth} events={ev.calEvents} primaryDay={ev.calDay}/>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:0 }}>
              {ev.details.map(([l,v],i) => (
                <div key={i} style={{ display:'flex', flexDirection:'column', gap:2, padding:'10px 0', borderBottom:`1px solid ${T.curtain}` }}>
                  <span style={{ fontFamily:T.mono, fontSize:'0.48rem', letterSpacing:'0.12em', textTransform:'uppercase', color:T.smoke }}>{l}</span>
                  <span style={{ fontFamily:T.mono, fontSize:'0.6rem', letterSpacing:'0.04em', color:T.ghost }}>{v}</span>
                </div>
              ))}
            </div>
            <a href="#" style={{ display:'block', marginTop:16, padding:'11px 0', border:`1px solid ${T.shadow}`, textAlign:'center', fontFamily:T.mono, fontSize:'0.58rem', fontWeight:500, letterSpacing:'0.12em', textTransform:'uppercase', color:T.mist, textDecoration:'none' }}>Reservar Mesa ›</a>
          </div>

          {/* Right: lineup + about */}
          <div style={{ flex:1, minWidth:240 }}>
            <p style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 12px' }}>Lineup</p>
            <span style={{ display:'inline-block', fontFamily:T.mono, fontSize:'0.52rem', fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', color:T.void, background:T.ghost, padding:'3px 8px 4px', marginBottom:14 }}>{ev.venue}</span>
            <div style={{ display:'flex', flexDirection:'column', gap:4, marginBottom:28 }}>
              {ev.lineup.map((a,i) => (
                <a key={i} href="#" style={{ display:'inline-flex', alignItems:'center', gap:6, fontFamily:T.serif, fontSize:'clamp(1.3rem,2.4vw,1.8rem)', fontWeight:400, textTransform:'uppercase', color:T.ghost, textDecoration:'none', lineHeight:1.2 }}>{a.name}<ChevronRight/></a>
              ))}
            </div>
            <p style={{ fontFamily:T.mono, fontSize:'0.52rem', letterSpacing:'0.16em', textTransform:'uppercase', color:T.smoke, margin:'0 0 12px' }}>Sobre el evento</p>
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {ev.about.map((p,i) => <p key={i} style={{ fontFamily:T.serif, fontSize:'0.95rem', lineHeight:1.7, color:T.mist, margin:0 }}>{p}</p>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


/* ══════════════════════════════════════════════════════════
   ROOT — dispatch to the right modal variant
   ══════════════════════════════════════════════════════════ */
const MODALS = { classic: ClassicModal, modern: ModernModal, calendar: CalendarModal };

export default function EventModals() {
  const [open, setOpen] = useState(null);
  const ev = EVENTS.find(e => e.id === open) ?? null;

  useEffect(() => {
    document.body.style.overflow = ev ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [ev]);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const ModalComp = ev ? (MODALS[ev.variant] ?? ClassicModal) : null;

  return (
    <>
      <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
        {EVENTS.map(e => (
          <button key={e.id} onClick={() => setOpen(e.id)}
            style={{
              display:'inline-flex', alignItems:'center', gap:12,
              height:44, paddingInline:22,
              fontFamily:T.mono, fontSize:'0.68rem', fontWeight:500,
              letterSpacing:'0.12em', textTransform:'uppercase', cursor:'pointer',
              background:T.stage, color:T.ghost, border:`1px solid ${T.shadow}`,
              transition:'border-color 150ms',
            }}
            onMouseEnter={ev => ev.currentTarget.style.borderColor = T.tung}
            onMouseLeave={ev => ev.currentTarget.style.borderColor = T.shadow}
          >
            <span style={{ color:T.tung, fontSize:'0.52rem', letterSpacing:'0.14em' }}>{e.label}</span>
            {e.title}
            <span style={{ fontFamily:T.mono, fontSize:'0.46rem', letterSpacing:'0.1em', color:T.smoke, textTransform:'uppercase' }}>{e.variant}</span>
          </button>
        ))}
      </div>
      {ev && ModalComp && <ModalComp ev={ev} onClose={() => setOpen(null)}/>}
    </>
  );
}
