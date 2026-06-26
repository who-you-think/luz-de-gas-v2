import { useState, useRef } from 'react';

/* ── Tokens ── */
const T = {
  void:     '#0F0F0F',
  velvet:   '#141210',
  stage:    '#1A1814',
  curtain:  '#23201B',
  shadow:   '#3D3A35',
  smoke:    '#6A665E',
  mist:     '#9E9A90',
  ghost:    '#EDEAE2',
  tung:     '#C9A96E',
  bordeaux: '#8B1C3A',
  ivoire:   '#FAF8F2',
  mono:     "'JetBrains Mono', monospace",
  serif:    "'Playfair Display', serif",
  corm:     "'Cormorant Garamond', serif",
};

/* ── Events data ── */
const EVENTS = [
  {
    name: 'Mimus', nameUpper: 'MIMUS',
    date: '21 MAY 2026', dow: 'JUE', time: '23:59', close: '05:00',
    venue: 'Sala Principal', age: '+21', genre: 'Techno · Minimal',
    image: '/referencia/mock-event-1.webp',
    num: 'LDG-A2026-0021', order: 'ORD-M0521-A',
    type: 'Entrada General',
  },
  {
    name: 'Olimpo', nameUpper: 'OLIMPO',
    date: '22 MAY 2026', dow: 'VIE', time: '00:00', close: '06:00',
    venue: 'Sala Principal', age: '+25', genre: 'House · Electronic',
    image: '/referencia/mock-event-2.webp',
    num: 'LDG-A2026-0022', order: 'ORD-O0522-B',
    type: 'Entrada General',
  },
  {
    name: 'Nácar', nameUpper: 'NÁCAR',
    date: '23 MAY 2026', dow: 'SÁB', time: '00:30', close: '06:00',
    venue: 'Sala Principal', age: '+18', genre: 'Deep House',
    image: '/referencia/mock-event-3.webp',
    num: 'LDG-A2026-0023', order: 'ORD-N0523-C',
    type: 'Entrada General',
  },
];

/* ── Copy-to-Figma button ── */
function CopyBtn({ getEl, isLight }) {
  const ref = useRef(null);
  function onClick() {
    const el = getEl();
    const btn = ref.current;
    if (!el || !btn) return;
    function done(label) {
      const orig = btn.textContent;
      btn.textContent = label;
      btn.classList.add('is-copied');
      setTimeout(() => { btn.textContent = orig; btn.classList.remove('is-copied'); }, 2000);
    }
    const svgEl = el.querySelector(':scope > svg');
    if (svgEl) {
      navigator.clipboard.writeText(new XMLSerializer().serializeToString(svgEl))
        .then(() => done('SVG!')).catch(() => done('Error'));
      return;
    }
    if (window._ldgCopyEl) { window._ldgCopyEl(el, btn); return; }
    done('No SVG');
  }
  return (
    <button ref={ref} className={`copy-micro${isLight ? ' is-light' : ''}`}
      style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}
      onClick={onClick}>
      Copy SVG
    </button>
  );
}

/* ── Ticket card wrapper with copy button ── */
function CopyItem({ label, isLight, children }) {
  const innerRef = useRef(null);
  return (
    <div>
      <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.48rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#3D3A35', margin: '0 0 10px' }}>{label}</p>
      <div style={{ position: 'relative' }}>
        <div ref={innerRef}>{children}</div>
        <CopyBtn getEl={() => innerRef.current} isLight={isLight}/>
      </div>
    </div>
  );
}

/* ── Shared: deterministic barcode ── */
function Barcode({ value = 'LDG', height = 44, color = T.ghost, bg = 'transparent' }) {
  let s = value.split('').reduce((a, c) => ((a * 31 + c.charCodeAt(0)) & 0x7fffffff), 7);
  const rng = () => { s = ((s * 1664525 + 1013904223) >>> 0); return s / 0xffffffff; };
  const bars = []; let x = 0;
  for (let i = 0; x < 200; i++) {
    const w = Math.max(1, Math.round(1 + rng() * 3.5));
    if (i % 2 === 0) bars.push({ x, w });
    x += w;
  }
  const vw = x;
  return (
    <svg width="100%" height={height} viewBox={`0 0 ${vw} ${height}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      {bg !== 'transparent' && <rect width={vw} height={height} fill={bg}/>}
      {bars.map((b, i) => <rect key={i} x={b.x} y={0} width={b.w} height={height} fill={color}/>)}
    </svg>
  );
}

/* ── Shared: buy button ── */
function BuyBtn({ label = 'Comprar Entrada', variant = 'ghost', fullWidth = true }) {
  const [hov, setHov] = useState(false);
  const styles = {
    ghost:  { bg: hov ? T.ghost : T.ghost,  border: 'none',                      color: T.void,  },
    tung:   { bg: hov ? '#B8942A' : T.tung, border: 'none',                      color: T.void,  },
    outline:{ bg: hov ? T.tung : 'transparent', border: `1px solid ${T.tung}`,  color: hov ? T.void : T.tung },
    dark:   { bg: hov ? T.curtain : T.stage, border: `1px solid ${T.shadow}`,    color: T.ghost, },
  };
  const s = styles[variant] || styles.ghost;
  return (
    <button onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ width: fullWidth ? '100%' : 'auto', padding: '13px 24px', background: s.bg, border: s.border, color: s.color, fontFamily: T.mono, fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', cursor: 'pointer', transition: 'background 200ms, color 200ms', borderRadius: 0, display: 'block' }}>
      {label}
    </button>
  );
}


/* ════════════════════════════════════════════════════════════
   TICKET 1 — Theatrical Card (SVG)
   Full-bleed photo, concave side notches, info below, CTA.
   ════════════════════════════════════════════════════════════ */
export function TicketTheatrical({ ev }) {
  const W = 280, H = 456, r = 18, nR = 14, nY = 200;
  const perfY = 382, btnY = 404;
  const id = ev.num.replace(/\W/g, '');
  const d = [
    `M ${r},0 H ${W-r} Q ${W},0 ${W},${r}`,
    `V ${nY-nR} A ${nR},${nR} 0 0 0 ${W},${nY+nR}`,
    `V ${H-r} Q ${W},${H} ${W-r},${H}`,
    `H ${r} Q 0,${H} 0,${H-r}`,
    `V ${nY+nR} A ${nR},${nR} 0 0 0 0,${nY-nR}`,
    `V ${r} Q 0,0 ${r},0 Z`,
  ].join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      <defs>
        <clipPath id={`t1c-${id}`}><path d={d}/></clipPath>
        <linearGradient id={`t1g-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(9,8,7,0.08)"/>
          <stop offset="100%" stopColor="rgba(9,8,7,0.65)"/>
        </linearGradient>
        <linearGradient id={`t1bg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={T.curtain}/><stop offset="100%" stopColor={T.shadow}/>
        </linearGradient>
      </defs>
      <g clipPath={`url(#t1c-${id})`}>
        <path d={d} fill={T.stage}/>
        {/* photo — gradient fallback for Figma paste */}
        <rect x="0" y="0" width={W} height={nY} fill={`url(#t1bg-${id})`}/>
        <image href={ev.image} x="0" y="0" width={W} height={nY} preserveAspectRatio="xMidYMid slice"/>
        <rect x="0" y="0" width={W} height={nY} fill={`url(#t1g-${id})`}/>
        {/* image overlays */}
        <text x={W-14} y="24" textAnchor="end" fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="2" fill="rgba(237,234,226,0.65)">Luz de Gas · Barcelona</text>
        <rect x="14" y="11" width="26" height="15" fill={T.tung}/>
        <text x="27" y="22.5" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7.5" fontWeight="600" fill={T.void}>{ev.age}</text>
        {/* ornament */}
        <text x={W/2} y={nY+28} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="4" fill={T.shadow}>◆ ─── LUZ DE GAS ─── ◆</text>
        {/* artist */}
        <text x={W/2} y={nY+72} textAnchor="middle" fontFamily="'Playfair Display',serif" fontSize="44" fontWeight="400" fill={T.ghost}>{ev.name}</text>
        <text x={W/2} y={nY+90} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="8.5" letterSpacing="2.5" fill={T.tung}>{ev.genre.toUpperCase()}</text>
        {/* date / time */}
        <text x={W/2-10} y={nY+120} textAnchor="end" fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="2" fill={T.smoke}>FECHA</text>
        <text x={W/2+10} y={nY+120} textAnchor="start" fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="2" fill={T.smoke}>HORARIO</text>
        <line x1={W/2} y1={nY+108} x2={W/2} y2={nY+140} stroke={T.shadow} strokeWidth="0.6"/>
        <text x={W/2-10} y={nY+138} textAnchor="end" fontFamily="'JetBrains Mono',monospace" fontSize="9.5" fill={T.ghost}>{ev.dow} · {ev.date.split(' ')[0]}</text>
        <text x={W/2+10} y={nY+138} textAnchor="start" fontFamily="'JetBrains Mono',monospace" fontSize="9.5" fill={T.ghost}>{ev.time}</text>
        {/* serial */}
        <text x={W/2} y={perfY-18} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="1" fill={T.shadow}>{ev.num}</text>
        {/* perforation */}
        <line x1="22" y1={perfY} x2={W-22} y2={perfY} stroke={T.shadow} strokeWidth="0.75" strokeDasharray="3 3.5"/>
        <circle cx="12" cy={perfY} r="9" fill={T.velvet} stroke={T.shadow} strokeWidth="0.4"/>
        <circle cx={W-12} cy={perfY} r="9" fill={T.velvet} stroke={T.shadow} strokeWidth="0.4"/>
        {/* CTA */}
        <rect x="0" y={btnY} width={W} height={H-btnY} fill={T.ghost}/>
        <text x={W/2} y={btnY+31} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="8.5" letterSpacing="5" fontWeight="600" fill={T.void}>COMPRAR ENTRADA</text>
      </g>
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   TICKET 2 — Physical Stub (SVG)
   Horizontal format, tear-off stub, barcode, serial number.
   ════════════════════════════════════════════════════════════ */
export function TicketStub({ ev }) {
  const W = 420, H = 200, sW = 118;
  const cx = sW / 2, cy = H / 2;
  const [d1, d2, d3] = [ev.date.split(' ')[0], ev.date.split(' ')[1], ev.date.split(' ')[2]];
  const meta = [['SALA', ev.venue], ['HORA', ev.time], ['EDAD', ev.age], ['TIPO', ev.type]];
  const colW = (W - sW - 32) / 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      {/* outer border */}
      <rect x="0.5" y="0.5" width={W-1} height={H-1} fill={T.stage} stroke={T.shadow} strokeWidth="1"/>
      {/* stub bg */}
      <rect x="0" y="0" width={sW} height={H} fill={T.curtain}/>
      {/* dashed divider */}
      <line x1={sW} y1="12" x2={sW} y2={H-12} stroke={T.shadow} strokeWidth="1.5" strokeDasharray="4 3"/>
      {/* punch holes */}
      <circle cx={sW} cy="0" r="9" fill={T.velvet} stroke={T.shadow} strokeWidth="0.5"/>
      <circle cx={sW} cy={H} r="9" fill={T.velvet} stroke={T.shadow} strokeWidth="0.5"/>
      {/* rotated artist name in stub */}
      <text transform={`rotate(-90,${cx},${cy})`} x={cx} y={cy+6} textAnchor="middle"
        fontFamily="'Playfair Display',serif" fontSize="22" fontWeight="400" fill={T.ghost}>{ev.name}</text>
      {/* stub date */}
      <text x={cx} y={H-44} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="2" fill={T.smoke}>{ev.dow}</text>
      <text x={cx} y={H-30} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="11" fill={T.tung}>{d1}</text>
      <text x={cx} y={H-16} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" fill={T.smoke}>{d2} {d3}</text>
      {/* main body — label */}
      <text x={sW+14} y="20" fontFamily="'JetBrains Mono',monospace" fontSize="7.5" letterSpacing="3" fill={T.smoke}>LUZ DE GAS · BARCELONA</text>
      {/* artist name */}
      <text x={sW+14} y="46" fontFamily="'Playfair Display',serif" fontSize="28" fontWeight="400" fill={T.ghost}>{ev.name}</text>
      <text x={sW+14} y="62" fontFamily="'JetBrains Mono',monospace" fontSize="8.5" letterSpacing="2" fill={T.tung}>{ev.genre.toUpperCase()}</text>
      {/* date badge */}
      <rect x={W-50} y="12" width="38" height="46" fill={T.tung}/>
      <text x={W-31} y="38" textAnchor="middle" fontFamily="'Playfair Display',serif" fontSize="24" fontWeight="400" fill={T.void}>{d1}</text>
      <text x={W-31} y="52" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7.5" fontWeight="700" letterSpacing="2" fill={T.void}>{d2}</text>
      {/* meta grid */}
      {meta.map(([l, v], i) => {
        const mx = sW + 14 + i * colW;
        return (
          <g key={l}>
            <text x={mx} y="82" fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="2" fill={T.smoke}>{l}</text>
            <text x={mx} y="96" fontFamily="'JetBrains Mono',monospace" fontSize="9" fill={T.ghost}>{v}</text>
          </g>
        );
      })}
      {/* barcode */}
      <SvgBarcode value={ev.num} x={sW+14} y={114} width={W-sW-64} height={36} color={T.tung}/>
      {/* serial */}
      <text x={sW+14} y="162" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="1.5" fill={T.smoke}>{ev.num}</text>
      <text x={W-14} y="162" textAnchor="end" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="1.5" fill={T.shadow}>RIP HERE →</text>
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   TICKET 3 — E-Ticket Digital
   Inspired by: Jisoo Blackpink e-ticket
   Clean two-section card, info grid, perforated divider,
   barcode. Adapted: dark theatrical card, Playfair heading,
   tungsten barcode, gold CTA button, mono metadata grid.
   ════════════════════════════════════════════════════════════ */
export function TicketDigital({ ev }) {
  const notchBg = T.velvet;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* ── Card ── */}
      <div style={{ background: T.stage, border: `1px solid ${T.shadow}` }}>

        {/* Header — dark accent strip with image */}
        <div style={{ position: 'relative', aspectRatio: '16/7', overflow: 'hidden' }}>
          <img src={ev.image} alt={ev.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}/>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(9,8,7,0.1) 30%, rgba(9,8,7,0.85) 100%)', pointerEvents: 'none' }}/>
          {/* Branding */}
          <p style={{ position: 'absolute', top: 12, left: 14, fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(237,234,226,0.6)', margin: 0 }}>
            Tu E-Ticket · Luz de Gas
          </p>
          <div style={{ position: 'absolute', bottom: 14, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.tung, margin: '0 0 4px' }}>{ev.genre}</p>
              <h2 style={{ fontFamily: T.serif, fontSize: '1.3rem', fontWeight: 400, fontStyle: 'italic', color: T.ghost, margin: 0, lineHeight: 1 }}>{ev.name}</h2>
            </div>
            <span style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.1em', color: T.void, background: T.tung, padding: '3px 7px', flexShrink: 0 }}>{ev.age}</span>
          </div>
        </div>

        {/* Info grid */}
        <div style={{ padding: '16px 16px 12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>
            {[
              ['Fecha', ev.dow + ' · ' + ev.date],
              ['Horario', ev.time + ' — ' + ev.close],
              ['Tipo', ev.type],
              ['Order ID', ev.order],
            ].map(([l, v]) => (
              <div key={l}>
                <p style={{ fontFamily: T.mono, fontSize: '0.42rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 3px' }}>{l}</p>
                <p style={{ fontFamily: T.mono, fontSize: '0.54rem', letterSpacing: '0.04em', color: T.ghost, margin: 0 }}>{v}</p>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, gridColumn: '1 / -1' }}>
            <p style={{ fontFamily: T.mono, fontSize: '0.42rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 3px' }}>Sala</p>
            <p style={{ fontFamily: T.mono, fontSize: '0.54rem', color: T.ghost, margin: 0 }}>{ev.venue} · C/ Muntaner 246, Barcelona</p>
          </div>
        </div>

        {/* Perforated divider */}
        <div style={{ position: 'relative', margin: '0 0 0 0' }}>
          <div style={{ borderTop: `1.5px dashed ${T.shadow}`, position: 'relative' }}>
            {/* Notch left */}
            <span style={{ position: 'absolute', left: -1, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, background: notchBg, borderRadius: '50%', display: 'block', border: `1px solid ${T.shadow}` }}/>
            {/* Notch right */}
            <span style={{ position: 'absolute', right: -1, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, background: notchBg, borderRadius: '50%', display: 'block', border: `1px solid ${T.shadow}` }}/>
          </div>
        </div>

        {/* Barcode section */}
        <div style={{ padding: '14px 16px 16px' }}>
          <div style={{ height: 50, marginBottom: 8 }}>
            <Barcode value={ev.num} height={50} color={T.tung}/>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontFamily: T.mono, fontSize: '0.4rem', letterSpacing: '0.1em', color: T.smoke, margin: 0 }}>{ev.num}</p>
            <p style={{ fontFamily: T.mono, fontSize: '0.4rem', letterSpacing: '0.1em', color: T.shadow, margin: 0 }}>Válido · 1 uso</p>
          </div>
        </div>
      </div>

      {/* CTA below card */}
      <BuyBtn variant="tung"/>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   Helper — inline SVG barcode (no foreignObject needed)
   ════════════════════════════════════════════════════════════ */
function SvgBarcode({ value, x, y, width, height, color }) {
  let s = value.split('').reduce((a, c) => ((a * 31 + c.charCodeAt(0)) & 0x7fffffff), 7);
  const rng = () => { s = ((s * 1664525 + 1013904223) >>> 0); return s / 0xffffffff; };
  const bars = []; let bx = 0;
  for (let i = 0; bx < 200; i++) {
    const w = Math.max(1, Math.round(1 + rng() * 3.5));
    if (i % 2 === 0) bars.push({ x: bx, w });
    bx += w;
  }
  const sc = width / bx;
  return bars.map((b, i) => (
    <rect key={i} x={x + b.x * sc} y={y} width={b.w * sc} height={height} fill={color}/>
  ));
}


/* ════════════════════════════════════════════════════════════
   TICKET 4 — Outline Shape
   Pure SVG ticket silhouette — stroke only, transparent fill.
   ════════════════════════════════════════════════════════════ */
export function TicketOutline({ ev }) {
  const W = 280, H = 440, r = 14, nR = 22, nY = H / 2;
  const d = [
    `M ${r},0 H ${W - r} Q ${W},0 ${W},${r}`,
    `V ${nY - nR} A ${nR},${nR} 0 0 0 ${W},${nY + nR}`,
    `V ${H - r} Q ${W},${H} ${W - r},${H}`,
    `H ${r} Q 0,${H} 0,${H - r}`,
    `V ${nY + nR} A ${nR},${nR} 0 0 0 0,${nY - nR}`,
    `V ${r} Q 0,0 ${r},0 Z`,
  ].join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      <path d={d} fill="none" stroke={T.tung} strokeWidth="1.5"/>
      <line x1="28" y1={nY} x2={W - 28} y2={nY} stroke={T.shadow} strokeWidth="0.75" strokeDasharray="3 3.5"/>

      {/* top */}
      <text x={W/2} y="40" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="8" letterSpacing="3" fill={T.smoke}>LUZ DE GAS</text>
      <text x={W/2} y="53" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="2" fill={T.shadow}>BARCELONA · DESDE 1995</text>
      <text x={W/2} y="136" textAnchor="middle" fontFamily="'Playfair Display',serif" fontSize="56" fontStyle="italic" fontWeight="400" fill={T.ghost}>{ev.name}</text>
      <text x={W/2} y="158" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="8.5" letterSpacing="2.5" fill={T.tung}>{ev.genre.toUpperCase()}</text>
      <text x={W/2} y="192" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontSize="11" letterSpacing="5" fill={T.shadow}>◆ ────── ◆</text>

      {/* bottom */}
      <text x={W/2} y={nY+50} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="12" letterSpacing="1.5" fill={T.ghost}>{ev.dow} · {ev.date}</text>
      <text x={W/2} y={nY+73} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="10" fill={T.smoke}>{ev.time} — {ev.close}</text>
      <text x={W/2} y={nY+100} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="8.5" letterSpacing="2.5" fill={T.shadow}>{ev.venue.toUpperCase()}</text>
      <text x={W/2} y={H-20} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="1" fill={T.shadow}>{ev.num}</text>
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   TICKET 5 — Modern Minimal (SVG)
   Oversized notches (28 px), huge serif name, clean grid.
   ════════════════════════════════════════════════════════════ */
export function TicketModern({ ev }) {
  const W = 280, nR = 28;
  // layout heights
  const accentH = 2, topPad = 26, labelH = 12, gap1 = 16, nameH = 58, gap2 = 6, genreH = 12, botPad = 22;
  const nY = accentH + topPad + labelH + gap1 + nameH + gap2 + genreH + botPad; // ≈154
  const gridH = 56, gridPad = 18, gridBotPad = 26;
  const btnH = 50;
  const H = nY + gridPad + gridH + gridBotPad + btnH; // ≈304

  const d = [
    `M 0,0 H ${W}`,
    `V ${nY-nR} A ${nR},${nR} 0 0 0 ${W},${nY+nR}`,
    `V ${H}`,
    `H 0`,
    `V ${nY+nR} A ${nR},${nR} 0 0 0 0,${nY-nR}`,
    `V 0 Z`,
  ].join(' ');

  const pairs = [['FECHA', `${ev.dow} ${ev.date}`], ['HORA', ev.time], ['SALA', ev.venue], ['EDAD', ev.age]];
  const btnY = H - btnH;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      <defs>
        <clipPath id={`t5c-${ev.num.replace(/\W/g,'')}`}><path d={d}/></clipPath>
      </defs>
      <g clipPath={`url(#t5c-${ev.num.replace(/\W/g,'')})`}>
        <path d={d} fill={T.void}/>
        {/* gold top accent */}
        <rect x="0" y="0" width={W} height={accentH} fill={T.tung}/>
        {/* label */}
        <text x="50" y={accentH+topPad+labelH-2} fontFamily="'JetBrains Mono',monospace" fontSize="7.5" letterSpacing="4" fill={T.smoke}>LUZ DE GAS</text>
        {/* artist name */}
        <text x="50" y={accentH+topPad+labelH+gap1+nameH-4} fontFamily="'Playfair Display',serif" fontSize="52" fontWeight="400" fill={T.ghost}>{ev.name}</text>
        {/* genre */}
        <text x="50" y={nY-botPad+genreH-2} fontFamily="'JetBrains Mono',monospace" fontSize="8.5" letterSpacing="3" fill={T.tung}>{ev.genre.toUpperCase()}</text>
        {/* thin gold divider */}
        <line x1="50" y1={nY} x2={W-50} y2={nY} stroke={T.tung} strokeWidth="0.75" opacity="0.3"/>
        {/* info grid — 2 columns × 2 rows */}
        {pairs.map(([l, v], i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const gx = col === 0 ? 50 : W / 2 + 10;
          const gy = nY + gridPad + row * 32;
          return (
            <g key={l}>
              <text x={gx} y={gy+9} fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="2.5" fill={T.shadow}>{l}</text>
              <text x={gx} y={gy+22} fontFamily="'JetBrains Mono',monospace" fontSize="10" fill={T.ghost}>{v}</text>
            </g>
          );
        })}
        {/* CTA — outline rect + text */}
        <rect x="0" y={btnY} width={W} height={btnH} fill="none" stroke={T.tung} strokeWidth="1"/>
        <text x={W/2} y={btnY+29} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="8" letterSpacing="4.5" fontWeight="600" fill={T.tung}>COMPRAR ENTRADA</text>
      </g>
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   TICKET 6 — Classic (exaggerated shape)
   Full scalloped left+right edges, ivory card, tear-line stub.
   ════════════════════════════════════════════════════════════ */
function buildScallopPath(W, H, r) {
  const n = Math.floor(H / (2 * r));
  const used = n * 2 * r;
  const padY = (H - used) / 2;
  let d = `M 0,0 H ${W}`;
  if (padY > 0) d += ` V ${padY}`;
  for (let i = 0; i < n; i++) d += ` A ${r},${r} 0 0 0 ${W},${padY + (i + 1) * 2 * r}`;
  if (padY > 0) d += ` V ${H}`;
  d += ` H 0`;
  if (padY > 0) d += ` V ${H - padY}`;
  for (let i = 0; i < n; i++) d += ` A ${r},${r} 0 0 1 0,${H - padY - (i + 1) * 2 * r}`;
  if (padY > 0) d += ` V 0`;
  d += ` Z`;
  return d;
}

export function TicketClassic({ ev }) {
  const W = 260, H = 440, r = 10, stubY = 300;
  const d = buildScallopPath(W, H, r);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      <path d={d} fill={T.ivoire}/>

      {/* top section */}
      <text x={W/2} y="32" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7.5" letterSpacing="3.5" fill={T.mist}>ENTRADA GENERAL</text>
      <line x1="18" y1="40" x2={W-18} y2="40" stroke="#D6C9B8" strokeWidth="0.6"/>

      <text x={W/2} y="124" textAnchor="middle" fontFamily="'Playfair Display',serif" fontSize="60" fontWeight="700" fill={T.void}>{ev.nameUpper}</text>
      <text x={W/2} y="144" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="8" letterSpacing="3" fill={T.mist}>{ev.venue.toUpperCase()}</text>
      <text x={W/2} y="163" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontSize="13" fontStyle="italic" fill="#9E9A90">{ev.genre}</text>
      <text x={W/2} y="192" textAnchor="middle" fontFamily="'Cormorant Garamond',serif" fontSize="10" letterSpacing="6" fill="#C8A84B">─── ✦ ───</text>

      {/* date / time */}
      <text x={W/2-48} y="220" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="2" fill={T.mist}>FECHA</text>
      <text x={W/2+48} y="220" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="2" fill={T.mist}>HORA</text>
      <text x={W/2-48} y="240" textAnchor="middle" fontFamily="'Playfair Display',serif" fontSize="16" fontWeight="700" fill={T.void}>{ev.date.split(' ')[0]} {ev.date.split(' ')[1]}</text>
      <text x={W/2+48} y="240" textAnchor="middle" fontFamily="'Playfair Display',serif" fontSize="16" fontWeight="700" fill={T.void}>{ev.time}</text>
      <line x1={W/2} y1="210" x2={W/2} y2="250" stroke="#D6C9B8" strokeWidth="0.6"/>
      <text x={W/2} y="272" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="1.5" fill="#C0BCB4">{ev.num}</text>

      {/* perforation tear line */}
      <line x1="18" y1={stubY} x2={W-18} y2={stubY} stroke="#C8C4BC" strokeWidth="0.75" strokeDasharray="4 4"/>
      {Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={18 + i * 19.5} cy={stubY} r="4.5" fill={T.ivoire}/>
      ))}

      {/* stub */}
      <text x={W/2} y={stubY+24} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="3" fill={T.mist}>CONSERVA ESTE RESGUARDO</text>
      <SvgBarcode value={ev.num} x={18} y={stubY+34} width={W-36} height={52} color="#B8B4AC"/>
      <text x={W/2} y={H-14} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="6.5" letterSpacing="1" fill="#C0BCB4">{ev.order}</text>
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   TICKET 7 — Corner Bite
   All 4 corners: concave quarter-circle bite (center AT the
   corner point, sweep=0). Plus theatrical side notches at nY.
   ════════════════════════════════════════════════════════════ */
export function TicketCornerBite({ ev }) {
  const W = 280, H = 440, r = 20, nR = 16, nY = 258;
  const id = ev.num.replace(/\W/g, '');
  const d = [
    `M ${r},0 H ${W-r} A ${r},${r} 0 0 0 ${W},${r}`,
    `V ${nY-nR} A ${nR},${nR} 0 0 0 ${W},${nY+nR}`,
    `V ${H-r} A ${r},${r} 0 0 0 ${W-r},${H}`,
    `H ${r} A ${r},${r} 0 0 0 0,${H-r}`,
    `V ${nY+nR} A ${nR},${nR} 0 0 0 0,${nY-nR}`,
    `V ${r} A ${r},${r} 0 0 0 ${r},0 Z`,
  ].join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block' }}>
      <defs>
        <clipPath id={`t7c-${id}`}><path d={d}/></clipPath>
      </defs>
      <g clipPath={`url(#t7c-${id})`}>
        <path d={d} fill={T.stage}/>

        {/* header */}
        <text x="26" y="56" fontFamily="'Playfair Display',serif" fontSize="52" fontWeight="400" fill={T.ghost}>{ev.date.split(' ')[0]}</text>
        <text x="26" y="68" fontFamily="'JetBrains Mono',monospace" fontSize="9" letterSpacing="2.5" fill={T.smoke}>{ev.date.split(' ')[1]} · {ev.dow}</text>
        <text x={W-24} y="26" textAnchor="end" fontFamily="'JetBrains Mono',monospace" fontSize="8" letterSpacing="3" fill={T.mist}>ENTRADA GENERAL</text>
        <text x={W-24} y="40" textAnchor="end" fontFamily="'JetBrains Mono',monospace" fontSize="7.5" letterSpacing="1.5" fill={T.shadow}>{ev.type}</text>
        <line x1="26" y1="78" x2={W-26} y2="78" stroke={T.shadow} strokeWidth="0.6"/>

        {/* artist */}
        <text x="26" y="146" fontFamily="'Playfair Display',serif" fontSize="56" fontWeight="700" fill={T.ghost}>{ev.nameUpper}</text>
        <text x="26" y="164" fontFamily="'JetBrains Mono',monospace" fontSize="8.5" letterSpacing="2" fill={T.tung}>{ev.genre.toUpperCase()}</text>
        <text x="26" y="179" fontFamily="'JetBrains Mono',monospace" fontSize="8" letterSpacing="2" fill={T.smoke}>{ev.venue.toUpperCase()}</text>
        <line x1="26" y1="192" x2={W-26} y2="192" stroke={T.shadow} strokeWidth="0.6"/>

        {/* time / age */}
        <text x="26" y="213" fontFamily="'JetBrains Mono',monospace" fontSize="14" fill={T.ghost}>{ev.time}</text>
        <text x="26" y="228" fontFamily="'JetBrains Mono',monospace" fontSize="9" fill={T.smoke}>{ev.close}</text>
        <rect x={W-58} y="200" width="32" height="34" fill={T.tung}/>
        <text x={W-42} y="222" textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="9.5" fontWeight="600" fill={T.void}>{ev.age}</text>

        {/* perforation at nY */}
        <line x1="26" y1={nY} x2={W-26} y2={nY} stroke={T.shadow} strokeWidth="0.75" strokeDasharray="3 3.5"/>
        <circle cx="0" cy={nY} r="13" fill={T.velvet} stroke={T.shadow} strokeWidth="0.4"/>
        <circle cx={W} cy={nY} r="13" fill={T.velvet} stroke={T.shadow} strokeWidth="0.4"/>

        {/* stub */}
        <text x={W/2} y={nY+28} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="3.5" fill={T.smoke}>CONSERVAR ESTE RESGUARDO</text>
        <SvgBarcode value={ev.num} x="26" y={nY+38} width={W-52} height={50} color={T.tung}/>
        <text x="26" y={nY+101} fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="1" fill={T.shadow}>{ev.num}</text>
        <text x={W-26} y={nY+101} textAnchor="end" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="1" fill={T.shadow}>{ev.order}</text>
        <text x={W/2} y={H-18} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="7" letterSpacing="3" fill={T.shadow}>LUZ DE GAS · BARCELONA</text>
      </g>
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   Root export
   ════════════════════════════════════════════════════════════ */
export default function Tickets() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 40, alignItems: 'start' }}>
      <CopyItem label="01 · Theatrical Card"><TicketTheatrical ev={EVENTS[0]}/></CopyItem>
      <CopyItem label="02 · Physical Stub"><TicketStub ev={EVENTS[1]}/></CopyItem>
      <CopyItem label="03 · E-Ticket Digital"><TicketDigital ev={EVENTS[2]}/></CopyItem>
      <CopyItem label="04 · Outline Shape"><TicketOutline ev={EVENTS[0]}/></CopyItem>
      <CopyItem label="05 · Modern Minimal"><TicketModern ev={EVENTS[1]}/></CopyItem>
      <CopyItem label="06 · Classic"><TicketClassic ev={EVENTS[2]}/></CopyItem>
      <CopyItem label="07 · Corner Bite"><TicketCornerBite ev={EVENTS[0]}/></CopyItem>
    </div>
  );
}
