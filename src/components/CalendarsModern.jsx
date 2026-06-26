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
  mono:     "'JetBrains Mono', monospace",
  serif:    "'Playfair Display', serif",
  corm:     "'Cormorant Garamond', serif",
};

const MES_ES  = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_ES = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];

/* ── Event data with images ── */
const EVENTS = {
  21: [{ name:'Mimus',          venue:'Sala Principal', time:'23:59', dow:'JUE', accent:T.tung,     image:'/referencia/mock-event-1.webp', age:'+21', genre:'Techno · Minimal' }],
  22: [{ name:'Olimpo',         venue:'Sala Principal', time:'00:00', dow:'VIE', accent:T.tung,     image:'/referencia/mock-event-2.webp', age:'+25', genre:'House · Electronic' }],
  23: [
    { name:'Nácar',             venue:'Sala Principal', time:'00:30', dow:'SÁB', accent:T.tung,     image:'/referencia/mock-event-3.webp', age:'+18', genre:'Deep House' },
    { name:'Tardet Closing',    venue:'Sala B',         time:'18:00', dow:'SÁB', accent:T.bordeaux, image:'/referencia/mock-event-4.webp', age:'+18', genre:'Pop · Dance' },
  ],
};

/* ── Shared utils ── */
function buildCells(year, month) {
  const firstDow = new Date(year, month, 1).getDay(); // 0=Sun
  const dim = new Date(year, month + 1, 0).getDate();
  return [...Array(firstDow).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)];
}

function useMonth(initY = 2026, initM = 4) {
  const [y, setY] = useState(initY);
  const [m, setM] = useState(initM);
  const prev = () => m === 0 ? (setM(11), setY(v => v - 1)) : setM(v => v - 1);
  const next = () => m === 11 ? (setM(0), setY(v => v + 1)) : setM(v => v + 1);
  return { y, m, prev, next };
}

function evOf(y, m, d) {
  return y === 2026 && m === 4 && d ? (EVENTS[d] ?? null) : null;
}

function NavArrow({ dir, onClick }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ background: 'none', border: 'none', color: h ? T.tung : T.smoke, cursor: 'pointer', fontFamily: T.mono, fontSize: '1rem', padding: '0 6px', transition: 'color 150ms' }}>
      {dir === 'prev' ? '‹' : '›'}
    </button>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL A — Photo Circle Calendar (SVG)
   Circular clipPath + <image> for each event photo so the
   circles, borders and layout copy faithfully to Figma.
   ════════════════════════════════════════════════════════════ */
export function PhotoCircleCalendar() {
  const { y, m, prev, next } = useMonth();
  const rawCells = buildCells(y, m);
  const [hovered, setHovered] = useState(null);

  const W = 420;
  const headerH = 52, namesH = 28, cellW = W / 7, cellH = 52;
  const rows = Math.ceil(rawCells.length / 7);
  const gridH = rows * cellH;
  const legendTopY = headerH + namesH + gridH + 16;
  const hovEvs = hovered ? (EVENTS[hovered] || null) : null;
  const legendH = hovEvs ? 44 : 0;
  const H = legendTopY + legendH;

  /* Precompute all circle positions so clipPaths can go in <defs> */
  const cellData = rawCells.map((d, i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const cx = col * cellW + cellW / 2;
    const topY = headerH + namesH + row * cellH;
    const ev = evOf(y, m, d);
    if (!d || !ev) return { d, cx, topY, ev: null, circles: [] };
    const n = ev.length;
    const startX = cx - (40 + (n - 1) * 26) / 2 + 20;
    const circles = ev.map((e, j) => ({
      e, ecx: startX + j * 26, ecy: topY + 22,
      clipId: `pca-${y}-${m}-${d}-${j}`,
    }));
    return { d, cx, topY, ev, circles };
  });

  /* Static legend clipPath positions (up to 3 items) */
  const legClips = [0, 1, 2].map(i => ({
    clipId: `pcl-${y}-${m}-${i}`,
    cx: 18 + i * 190 + 11, cy: legendTopY + 12 + 11,
  }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', userSelect: 'none' }}>
      <defs>
        {/* cell photo clips */}
        {cellData.flatMap(({ circles }) => circles.map(({ clipId, ecx, ecy }) => (
          <clipPath key={clipId} id={clipId} clipPathUnits="userSpaceOnUse">
            <circle cx={ecx} cy={ecy} r={20}/>
          </clipPath>
        )))}
        {/* legend photo clips */}
        {legClips.map(({ clipId, cx, cy }) => (
          <clipPath key={clipId} id={clipId} clipPathUnits="userSpaceOnUse">
            <circle cx={cx} cy={cy} r={11}/>
          </clipPath>
        ))}
      </defs>

      {/* Background + border */}
      <rect width={W} height={H} fill={T.velvet}/>
      <rect x="0.5" y="0.5" width={W-1} height={H-1} fill="none" stroke={T.shadow} strokeWidth="1"/>

      {/* ── Header ── */}
      <line x1="0" y1={headerH} x2={W} y2={headerH} stroke={T.curtain} strokeWidth="1"/>
      <g onClick={prev} style={{ cursor: 'pointer' }}>
        <rect x="0" y="0" width="50" height={headerH} fill="transparent"/>
        <polygon points="22,26 30,19 30,33" fill={T.smoke}/>
      </g>
      <text x={W/2} y="32" textAnchor="middle" fontFamily="'Playfair Display',serif"
        fontSize="18" fontWeight="400" fill={T.ghost} letterSpacing="1">{MES_ES[m]} {y}</text>
      <g onClick={next} style={{ cursor: 'pointer' }}>
        <rect x={W-50} y="0" width="50" height={headerH} fill="transparent"/>
        <polygon points={`${W-22},26 ${W-30},19 ${W-30},33`} fill={T.smoke}/>
      </g>

      {/* ── Day names ── */}
      {DIAS_ES.map((day, i) => (
        <text key={day} x={i * cellW + cellW / 2} y={headerH + namesH - 7}
          textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
          fontSize="7" letterSpacing="2" fill={[0,6].includes(i) ? T.tung : T.smoke}>
          {day}
        </text>
      ))}

      {/* ── Day cells ── */}
      {cellData.map(({ d, cx, topY, ev, circles }, i) => {
        if (!d) return null;
        const isHov = hovered === d && !!ev;

        if (ev) {
          return (
            <g key={i} onMouseEnter={() => setHovered(d)} onMouseLeave={() => setHovered(null)}
              style={{ cursor: 'pointer' }}>
              {circles.map(({ e, ecx, ecy, clipId }, j) => (
                <g key={j}>
                  <image href={e.image} x={ecx-20} y={ecy-20} width="40" height="40"
                    clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid slice"/>
                  <circle cx={ecx} cy={ecy} r={20} fill="none"
                    stroke={isHov ? T.tung : T.curtain} strokeWidth="2"/>
                </g>
              ))}
              <text x={cx} y={topY+47} textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
                fontSize="8" letterSpacing="1" fontWeight="500"
                fill={isHov ? T.tung : T.mist}>{d}</text>
            </g>
          );
        }

        return (
          <text key={i} x={cx} y={topY+27} textAnchor="middle"
            fontFamily="'JetBrains Mono',monospace" fontSize="10" fill={T.smoke}>{d}</text>
        );
      })}

      {/* ── Hover legend ── */}
      {hovEvs && (
        <g>
          <line x1="0" y1={legendTopY} x2={W} y2={legendTopY} stroke={T.curtain} strokeWidth="1"/>
          {hovEvs.map((e, i) => {
            const { clipId, cx: lx, cy: ly } = legClips[i];
            const tx = lx - 11 + 28;
            return (
              <g key={i}>
                <image href={e.image} x={lx-11} y={ly-11} width="22" height="22"
                  clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid slice"/>
                <circle cx={lx} cy={ly} r={11} fill="none" stroke={T.shadow} strokeWidth="0.5"/>
                <text x={tx} y={ly-3} fontFamily="'JetBrains Mono',monospace" fontSize="7.5"
                  letterSpacing="2" fill={T.ghost}>{e.name.toUpperCase()}</text>
                <text x={tx} y={ly+9} fontFamily="'JetBrains Mono',monospace" fontSize="7"
                  fill={T.smoke}>{e.time} · {e.venue}</text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL A2 — Photo Circle + Labels
   Same dark grid but gold ring always visible + event name
   shown inline below each photo circle.
   ════════════════════════════════════════════════════════════ */
export function PhotoCircleLabeled() {
  const { y, m, prev, next } = useMonth();
  const rawCells = buildCells(y, m);
  const [hovered, setHovered] = useState(null);

  const W = 420, headerH = 52, namesH = 28, cellW = W / 7, cellH = 66;
  const rows = Math.ceil(rawCells.length / 7);
  const H = headerH + namesH + rows * cellH + 16;

  const cellData = rawCells.map((d, i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const cx = col * cellW + cellW / 2;
    const topY = headerH + namesH + row * cellH;
    const ev = evOf(y, m, d);
    if (!d || !ev) return { d, cx, topY, ev: null, circles: [] };
    const n = ev.length;
    const startX = cx - (40 + (n - 1) * 26) / 2 + 20;
    const circles = ev.map((e, j) => ({
      e, ecx: startX + j * 26, ecy: topY + 22,
      clipId: `pa2-${y}-${m}-${d}-${j}`,
    }));
    return { d, cx, topY, ev, circles };
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', userSelect: 'none' }}>
      <defs>
        {cellData.flatMap(({ circles }) => circles.map(({ clipId, ecx, ecy }) => (
          <clipPath key={clipId} id={clipId} clipPathUnits="userSpaceOnUse">
            <circle cx={ecx} cy={ecy} r={20}/>
          </clipPath>
        )))}
      </defs>

      <rect width={W} height={H} fill={T.velvet}/>
      <rect x="0.5" y="0.5" width={W-1} height={H-1} fill="none" stroke={T.shadow} strokeWidth="1"/>

      <line x1="0" y1={headerH} x2={W} y2={headerH} stroke={T.curtain} strokeWidth="1"/>
      <g onClick={prev} style={{ cursor: 'pointer' }}>
        <rect x="0" y="0" width="50" height={headerH} fill="transparent"/>
        <polygon points="22,26 30,19 30,33" fill={T.smoke}/>
      </g>
      <text x={W/2} y="32" textAnchor="middle" fontFamily="'Playfair Display',serif"
        fontSize="18" fontWeight="400" fill={T.ghost} letterSpacing="1">{MES_ES[m]} {y}</text>
      <g onClick={next} style={{ cursor: 'pointer' }}>
        <rect x={W-50} y="0" width="50" height={headerH} fill="transparent"/>
        <polygon points={`${W-22},26 ${W-30},19 ${W-30},33`} fill={T.smoke}/>
      </g>

      {DIAS_ES.map((day, i) => (
        <text key={day} x={i * cellW + cellW / 2} y={headerH + namesH - 7}
          textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
          fontSize="7" letterSpacing="2" fill={[0,6].includes(i) ? T.tung : T.smoke}>{day}</text>
      ))}

      {cellData.map(({ d, cx, topY, ev, circles }, i) => {
        if (!d) return null;
        const isHov = hovered === d && !!ev;
        if (ev) {
          return (
            <g key={i} onMouseEnter={() => setHovered(d)} onMouseLeave={() => setHovered(null)}
              style={{ cursor: 'pointer' }}>
              {circles.map(({ e, ecx, ecy, clipId }, j) => (
                <g key={j}>
                  <image href={e.image} x={ecx-20} y={ecy-20} width="40" height="40"
                    clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid slice"/>
                  <circle cx={ecx} cy={ecy} r={20} fill="none"
                    stroke={T.tung} strokeWidth={isHov ? 2.5 : 1.5}/>
                </g>
              ))}
              <text x={cx} y={topY+50} textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
                fontSize="7.5" letterSpacing="0.5" fill={isHov ? T.ghost : T.tung}>{d}</text>
              <text x={cx} y={topY+61} textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
                fontSize="6" letterSpacing="0.5" fill={isHov ? T.tung : T.smoke}>
                {ev.map(e => e.name.split(' ')[0]).join(' / ')}
              </text>
            </g>
          );
        }
        return (
          <text key={i} x={cx} y={topY+34} textAnchor="middle"
            fontFamily="'JetBrains Mono',monospace" fontSize="10" fill={T.shadow}>{d}</text>
        );
      })}
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL A3 — Photo Circle Light
   Ivory palette, Cormorant header, thin dark rings.
   ════════════════════════════════════════════════════════════ */
export function PhotoCircleLight() {
  const { y, m, prev, next } = useMonth();
  const rawCells = buildCells(y, m);
  const [hovered, setHovered] = useState(null);

  const W = 420, headerH = 52, namesH = 28, cellW = W / 7, cellH = 52;
  const rows = Math.ceil(rawCells.length / 7);
  const legendTopY = headerH + namesH + rows * cellH + 16;
  const hovEvs = hovered ? (EVENTS[hovered] || null) : null;
  const H = legendTopY + (hovEvs ? 44 : 0);

  const cellData = rawCells.map((d, i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const cx = col * cellW + cellW / 2;
    const topY = headerH + namesH + row * cellH;
    const ev = evOf(y, m, d);
    if (!d || !ev) return { d, cx, topY, ev: null, circles: [] };
    const n = ev.length;
    const startX = cx - (40 + (n - 1) * 26) / 2 + 20;
    const circles = ev.map((e, j) => ({
      e, ecx: startX + j * 26, ecy: topY + 22,
      clipId: `pa3-${y}-${m}-${d}-${j}`,
    }));
    return { d, cx, topY, ev, circles };
  });

  const legClips = [0, 1, 2].map(i => ({
    clipId: `pl3-${y}-${m}-${i}`,
    cx: 18 + i * 190 + 11, cy: legendTopY + 12 + 11,
  }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', userSelect: 'none' }}>
      <defs>
        {cellData.flatMap(({ circles }) => circles.map(({ clipId, ecx, ecy }) => (
          <clipPath key={clipId} id={clipId} clipPathUnits="userSpaceOnUse">
            <circle cx={ecx} cy={ecy} r={20}/>
          </clipPath>
        )))}
        {legClips.map(({ clipId, cx, cy }) => (
          <clipPath key={clipId} id={clipId} clipPathUnits="userSpaceOnUse">
            <circle cx={cx} cy={cy} r={11}/>
          </clipPath>
        ))}
      </defs>

      <rect width={W} height={H} fill={T.ivoire}/>
      <rect x="0.5" y="0.5" width={W-1} height={H-1} fill="none" stroke="#D6C9B8" strokeWidth="1"/>

      <line x1="0" y1={headerH} x2={W} y2={headerH} stroke="#D6C9B8" strokeWidth="1"/>
      <g onClick={prev} style={{ cursor: 'pointer' }}>
        <rect x="0" y="0" width="50" height={headerH} fill="transparent"/>
        <polygon points="22,26 30,19 30,33" fill="#9E9A90"/>
      </g>
      <text x={W/2} y="33" textAnchor="middle" fontFamily="'Cormorant Garamond',serif"
        fontSize="21" fontStyle="italic" fontWeight="400" fill={T.void} letterSpacing="1">{MES_ES[m]} {y}</text>
      <g onClick={next} style={{ cursor: 'pointer' }}>
        <rect x={W-50} y="0" width="50" height={headerH} fill="transparent"/>
        <polygon points={`${W-22},26 ${W-30},19 ${W-30},33`} fill="#9E9A90"/>
      </g>

      {DIAS_ES.map((day, i) => (
        <text key={day} x={i * cellW + cellW / 2} y={headerH + namesH - 7}
          textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
          fontSize="7" letterSpacing="2" fill={[0,6].includes(i) ? T.tung : '#9E9A90'}>{day}</text>
      ))}

      {cellData.map(({ d, cx, topY, ev, circles }, i) => {
        if (!d) return null;
        const isHov = hovered === d && !!ev;
        if (ev) {
          return (
            <g key={i} onMouseEnter={() => setHovered(d)} onMouseLeave={() => setHovered(null)}
              style={{ cursor: 'pointer' }}>
              {circles.map(({ e, ecx, ecy, clipId }, j) => (
                <g key={j}>
                  <image href={e.image} x={ecx-20} y={ecy-20} width="40" height="40"
                    clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid slice"/>
                  <circle cx={ecx} cy={ecy} r={20} fill="none"
                    stroke={isHov ? T.tung : '#C8C4BC'} strokeWidth={isHov ? 2.5 : 1.5}/>
                </g>
              ))}
              <text x={cx} y={topY+47} textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
                fontSize="8" letterSpacing="1" fontWeight="500"
                fill={isHov ? T.tung : '#6B5C4E'}>{d}</text>
            </g>
          );
        }
        return (
          <text key={i} x={cx} y={topY+27} textAnchor="middle"
            fontFamily="'JetBrains Mono',monospace" fontSize="10" fill="#C8C4BC">{d}</text>
        );
      })}

      {hovEvs && (
        <g>
          <line x1="0" y1={legendTopY} x2={W} y2={legendTopY} stroke="#D6C9B8" strokeWidth="1"/>
          {hovEvs.map((e, i) => {
            const { clipId, cx: lx, cy: ly } = legClips[i];
            const tx = lx - 11 + 28;
            return (
              <g key={i}>
                <image href={e.image} x={lx-11} y={ly-11} width="22" height="22"
                  clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid slice"/>
                <circle cx={lx} cy={ly} r={11} fill="none" stroke="#C8C4BC" strokeWidth="0.5"/>
                <text x={tx} y={ly-3} fontFamily="'JetBrains Mono',monospace" fontSize="7.5"
                  letterSpacing="2" fill={T.void}>{e.name.toUpperCase()}</text>
                <text x={tx} y={ly+9} fontFamily="'JetBrains Mono',monospace" fontSize="7"
                  fill="#6B5C4E">{e.time} · {e.venue}</text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL A4 — Photo Circle Grid
   Number lives INSIDE the circle; circles fill their grid
   cells so the layout reads as a uniform auto-layout grid.
   ════════════════════════════════════════════════════════════ */
export function PhotoCircleGrid() {
  const { y, m, prev, next } = useMonth();
  const rawCells = buildCells(y, m);
  const [hovered, setHovered] = useState(null);

  const W = 420, headerH = 48, namesH = 38;
  const cellW = W / 7, cellH = 60, r = 26;
  const rows = Math.ceil(rawCells.length / 7);
  const H = headerH + namesH + rows * cellH + 12;

  /* one clipPath per event day — centered on the cell */
  const clips = rawCells
    .map((d, i) => {
      const ev = evOf(y, m, d);
      if (!d || !ev) return null;
      const col = i % 7, row = Math.floor(i / 7);
      const cx = col * cellW + cellW / 2;
      const cy = headerH + namesH + row * cellH + cellH / 2;
      return { d, cx, cy, ev, id: `pg-${y}-${m}-${d}` };
    })
    .filter(Boolean);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', userSelect: 'none' }}>
      <defs>
        {clips.map(({ id, cx, cy }) => (
          <clipPath key={id} id={id} clipPathUnits="userSpaceOnUse">
            <circle cx={cx} cy={cy} r={r}/>
          </clipPath>
        ))}
      </defs>

      <rect width={W} height={H} fill={T.void}/>

      {/* ── Header ── */}
      <g onClick={prev} style={{ cursor: 'pointer' }}>
        <rect x="0" y="0" width="50" height={headerH} fill="transparent"/>
        <polygon points="20,24 28,17 28,31" fill={T.smoke}/>
      </g>
      <text x={W/2} y={headerH*0.68} textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
        fontSize="12" letterSpacing="4" fill={T.ghost}>{MES_ES[m].toUpperCase()} {y}</text>
      <g onClick={next} style={{ cursor: 'pointer' }}>
        <rect x={W-50} y="0" width="50" height={headerH} fill="transparent"/>
        <polygon points={`${W-20},24 ${W-28},17 ${W-28},31`} fill={T.smoke}/>
      </g>

      {/* ── Day names ── */}
      {DIAS_ES.map((day, i) => (
        <text key={day} x={i * cellW + cellW / 2} y={headerH + namesH - 10}
          textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
          fontSize="10" letterSpacing="2" fill={[0,6].includes(i) ? T.tung : T.smoke}>{day}</text>
      ))}

      {/* ── Day cells ── */}
      {rawCells.map((d, i) => {
        if (!d) return null;
        const col = i % 7, row = Math.floor(i / 7);
        const cx = col * cellW + cellW / 2;
        const cy = headerH + namesH + row * cellH + cellH / 2;
        const ev = evOf(y, m, d);
        const isHov = hovered === d && !!ev;

        if (ev) {
          const clipId = `pg-${y}-${m}-${d}`;
          return (
            <g key={i} onMouseEnter={() => setHovered(d)} onMouseLeave={() => setHovered(null)}
              style={{ cursor: 'pointer' }}>
              {/* photo fills circle */}
              <image href={ev[0].image} x={cx-r} y={cy-r} width={r*2} height={r*2}
                clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid slice"/>
              {/* subtle dark scrim for legibility */}
              <circle cx={cx} cy={cy} r={r} fill="rgba(0,0,0,0.28)"/>
              {/* gold ring on hover */}
              {isHov && <circle cx={cx} cy={cy} r={r+2.5} fill="none" stroke={T.tung} strokeWidth="2"/>}
              {/* date number on top */}
              <text x={cx} y={cy+5} textAnchor="middle" fontFamily="'JetBrains Mono',monospace"
                fontSize="15" fontWeight="600" fill="white">{d}</text>
            </g>
          );
        }

        return (
          <text key={i} x={cx} y={cy+5} textAnchor="middle"
            fontFamily="'JetBrains Mono',monospace" fontSize="14" fill={T.smoke}>{d}</text>
        );
      })}
    </svg>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL B — Event Cards Strip
   Full-bleed image cards with date badge; inspired by the
   mobile events list in the reference. Adapted: theatrical
   gradient overlay, Playfair title, gold date badge with
   Luz de Gas mono metadata. Vertical scrollable list.
   ════════════════════════════════════════════════════════════ */
export function EventCardsStrip() {
  const allEvents = Object.entries(EVENTS).flatMap(([day, evs]) =>
    evs.map(e => ({ ...e, day: Number(day) }))
  );

  return (
    <div style={{ background: T.void, border: `1px solid ${T.shadow}`, width: '100%' }}>
      {/* Header */}
      <div style={{ padding: '14px 18px 12px', borderBottom: `1px solid ${T.curtain}` }}>
        <p style={{ fontFamily: T.mono, fontSize: '0.48rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 4px' }}>Mayo 2026</p>
        <p style={{ fontFamily: T.serif, fontSize: '1.2rem', fontWeight: 400, color: T.ghost, margin: 0 }}>Próximos eventos</p>
      </div>

      {/* Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: 2, background: T.curtain }}>
        {allEvents.map((e, i) => (
          <EventCard key={i} ev={e}/>
        ))}
      </div>
    </div>
  );
}

function EventCard({ ev }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ position: 'relative', aspectRatio: '3/1', overflow: 'hidden', cursor: 'pointer', background: T.stage }}
    >
      {/* Image */}
      <img src={ev.image} alt={ev.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block', transform: hov ? 'scale(1.04)' : 'scale(1)', transition: 'transform 400ms ease', filter: hov ? 'brightness(0.85)' : 'brightness(0.7)' }}/>

      {/* Gradient */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(9,8,7,0.8) 0%, rgba(9,8,7,0.2) 60%, transparent 100%)', pointerEvents: 'none' }}/>

      {/* Date badge — top right */}
      <div style={{ position: 'absolute', top: 14, right: 14, background: T.tung, padding: '6px 10px', textAlign: 'center', minWidth: 44 }}>
        <p style={{ fontFamily: T.serif, fontSize: '1.2rem', fontWeight: 400, color: T.void, margin: 0, lineHeight: 1 }}>{ev.day}</p>
        <p style={{ fontFamily: T.mono, fontSize: '0.4rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: T.void, margin: 0 }}>MAY</p>
      </div>

      {/* Age badge — top left */}
      <div style={{ position: 'absolute', top: 14, left: 14, background: 'rgba(15,15,15,0.72)', border: `1px solid rgba(237,234,226,0.2)`, padding: '3px 7px', backdropFilter: 'blur(4px)' }}>
        <span style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.1em', color: T.ghost }}>{ev.age}</span>
      </div>

      {/* Content — bottom left */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 70, padding: '10px 16px 12px' }}>
        <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: T.tung, margin: '0 0 3px' }}>
          {ev.dow} · {ev.time} · {ev.venue}
        </p>
        <h3 style={{ fontFamily: T.serif, fontSize: 'clamp(1rem, 2.5vw, 1.5rem)', fontWeight: 400, color: T.ghost, margin: '0 0 2px', lineHeight: 1.1 }}>{ev.name}</h3>
        <p style={{ fontFamily: T.mono, fontSize: '0.42rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: T.mist, margin: 0 }}>{ev.genre}</p>
      </div>

      {/* CTA — bottom right */}
      <div style={{ position: 'absolute', bottom: 12, right: 14, opacity: hov ? 1 : 0, transition: 'opacity 200ms' }}>
        <a href="#" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '7px 14px', background: T.ghost, color: T.void, fontFamily: T.mono, fontSize: '0.48rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', textDecoration: 'none' }}>Entradas</a>
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL C — Split Interactive Calendar
   Left: compact month grid. Right: event detail panel that
   updates on date click. Classical grid, modern split panel.
   When no event selected: neutral placeholder. When event:
   artist photo + full info + ticket CTA.
   ════════════════════════════════════════════════════════════ */
export function SplitInteractiveCalendar() {
  const { y, m, prev, next } = useMonth();
  const cells = buildCells(y, m);
  const [selDay, setSelDay] = useState(21); // start on first event

  const selEvs = evOf(y, m, selDay);
  const [selEvIdx, setSelEvIdx] = useState(0);
  const selEv = selEvs ? selEvs[Math.min(selEvIdx, selEvs.length - 1)] : null;

  const handleDayClick = (d) => {
    if (!d) return;
    setSelDay(d);
    setSelEvIdx(0);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', border: `1px solid ${T.shadow}`, width: '100%', background: T.void }}>

      {/* ── Left: Calendar ── */}
      <div style={{ borderRight: `1px solid ${T.shadow}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderBottom: `1px solid ${T.shadow}` }}>
          <NavArrow dir="prev" onClick={prev}/>
          <p style={{ fontFamily: T.mono, fontSize: '0.52rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: T.ghost, margin: 0 }}>{MES_ES[m].slice(0,3)} {y}</p>
          <NavArrow dir="next" onClick={next}/>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', padding: '8px 6px 2px' }}>
          {['D','L','M','X','J','V','S'].map(d => (
            <div key={d} style={{ textAlign: 'center', fontFamily: T.mono, fontSize: '0.4rem', letterSpacing: '0.1em', color: T.shadow, paddingBottom: 4 }}>{d}</div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', padding: '0 6px 12px', gap: '1px 0' }}>
          {cells.map((d, i) => {
            const ev = evOf(y, m, d);
            const isSel = d === selDay;
            return (
              <div key={i} onClick={() => handleDayClick(d)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 30, borderRadius: 2, cursor: d ? 'pointer' : 'default', background: isSel ? T.tung : 'transparent', position: 'relative', transition: 'background 150ms' }}>
                {d && <>
                  <span style={{ fontFamily: T.mono, fontSize: '0.54rem', color: isSel ? T.void : ev ? T.tung : T.smoke, fontWeight: isSel || ev ? 600 : 400 }}>{d}</span>
                  {ev && !isSel && (
                    <span style={{ position: 'absolute', bottom: 3, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 2 }}>
                      {ev.map((_, j) => <span key={j} style={{ width: 3, height: 3, borderRadius: '50%', background: T.tung, display: 'block' }}/>)}
                    </span>
                  )}
                </>}
              </div>
            );
          })}
        </div>

        {/* Mini event list for selected day */}
        {selEvs && (
          <div style={{ borderTop: `1px solid ${T.curtain}`, padding: '10px 12px' }}>
            <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 8px' }}>
              {selEvs[0].dow} {selDay} — {selEvs.length} evento{selEvs.length > 1 ? 's' : ''}
            </p>
            {selEvs.map((e, i) => (
              <div key={i} onClick={() => setSelEvIdx(i)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer', borderBottom: i < selEvs.length - 1 ? `1px solid ${T.curtain}` : 'none', opacity: selEvIdx === i ? 1 : 0.5, transition: 'opacity 150ms' }}>
                <img src={e.image} alt={e.name} style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}/>
                <div>
                  <p style={{ fontFamily: T.mono, fontSize: '0.46rem', letterSpacing: '0.06em', color: T.ghost, margin: 0 }}>{e.name}</p>
                  <p style={{ fontFamily: T.mono, fontSize: '0.4rem', letterSpacing: '0.06em', color: T.smoke, margin: 0 }}>{e.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Right: Event detail ── */}
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: 380 }}>
        {selEv ? (
          <>
            {/* Hero image */}
            <div style={{ position: 'relative', aspectRatio: '16/7', overflow: 'hidden', flexShrink: 0 }}>
              <img src={selEv.image} alt={selEv.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}/>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 50%, rgba(9,8,7,0.85) 100%)', pointerEvents: 'none' }}/>
              {/* Date badge */}
              <div style={{ position: 'absolute', top: 14, right: 14, background: T.tung, padding: '8px 12px', textAlign: 'center' }}>
                <p style={{ fontFamily: T.serif, fontSize: '1.5rem', fontWeight: 400, color: T.void, margin: 0, lineHeight: 1 }}>{selDay}</p>
                <p style={{ fontFamily: T.mono, fontSize: '0.42rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: T.void, margin: '1px 0 0' }}>MAY</p>
              </div>
              {/* Event name on image */}
              <div style={{ position: 'absolute', bottom: 14, left: 16, right: 70 }}>
                <p style={{ fontFamily: T.mono, fontSize: '0.46rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.tung, margin: '0 0 4px' }}>{selEv.dow} · {selEv.venue}</p>
                <h3 style={{ fontFamily: T.serif, fontSize: 'clamp(1.2rem,2.5vw,1.8rem)', fontWeight: 400, color: T.ghost, margin: 0, lineHeight: 1 }}>{selEv.name}</h3>
              </div>
            </div>

            {/* Info */}
            <div style={{ padding: '18px 20px 20px', display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
              <div style={{ display: 'flex', gap: 20 }}>
                {[['Horario', selEv.time], ['Sala', selEv.venue], ['Edad', selEv.age], ['Género', selEv.genre]].map(([l, v]) => (
                  <div key={l}>
                    <p style={{ fontFamily: T.mono, fontSize: '0.42rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 3px' }}>{l}</p>
                    <p style={{ fontFamily: T.mono, fontSize: '0.56rem', letterSpacing: '0.04em', color: T.ghost, margin: 0 }}>{v}</p>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 'auto', display: 'flex', gap: 10 }}>
                <a href="#" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '11px 0', background: T.ghost, color: T.void, fontFamily: T.mono, fontSize: '0.6rem', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', textDecoration: 'none' }}>Comprar Entradas</a>
                <a href="#" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '11px 0', background: 'transparent', color: T.mist, fontFamily: T.mono, fontSize: '0.6rem', fontWeight: 500, letterSpacing: '0.14em', textTransform: 'uppercase', textDecoration: 'none', border: `1px solid ${T.shadow}` }}>Reservar Mesa</a>
              </div>
            </div>
          </>
        ) : (
          /* No event selected */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 }}>
            <p style={{ fontFamily: T.serif, fontSize: '1.2rem', fontWeight: 400, fontStyle: 'italic', color: T.shadow, margin: 0, textAlign: 'center' }}>Sin eventos este día</p>
            <p style={{ fontFamily: T.mono, fontSize: '0.5rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: T.shadow, margin: 0 }}>Selecciona otro día</p>
          </div>
        )}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   Root export — three proposals laid out
   ════════════════════════════════════════════════════════════ */
const meta = {
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: '0.48rem', letterSpacing: '0.14em',
  textTransform: 'uppercase', color: '#3D3A35', margin: '0 0 8px',
};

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

function CopyItem({ label, isLight, children, style }) {
  const innerRef = useRef(null);
  return (
    <div style={style}>
      <p style={meta}>{label}</p>
      <div style={{ position: 'relative' }}>
        <div ref={innerRef}>{children}</div>
        <CopyBtn getEl={() => innerRef.current} isLight={isLight}/>
      </div>
    </div>
  );
}

export default function CalendarsModern() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
      <div>
        <p style={meta}>A · Photo Circle — imagen de artista sobre fecha</p>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <CopyItem label="A.1 · Original (dark)" style={{ flex: '1 1 340px' }}><PhotoCircleCalendar/></CopyItem>
          <CopyItem label="A.2 · Gold labels" style={{ flex: '1 1 340px' }}><PhotoCircleLabeled/></CopyItem>
          <CopyItem label="A.3 · Light / ivory" style={{ flex: '1 1 340px' }}><PhotoCircleLight/></CopyItem>
          <CopyItem label="A.4 · Number inside circle" style={{ flex: '1 1 340px' }}><PhotoCircleGrid/></CopyItem>
        </div>
      </div>
      <CopyItem label="B · Event Cards — tarjetas full-bleed con badge de fecha" style={{ maxWidth: 680 }}>
        <EventCardsStrip/>
      </CopyItem>
      <CopyItem label="C · Split Interactive — grid + panel de evento al hacer clic">
        <SplitInteractiveCalendar/>
      </CopyItem>
    </div>
  );
}
