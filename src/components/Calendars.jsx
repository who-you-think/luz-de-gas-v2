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
  craie:    '#EDE7DD',
  dentelle: '#D6C9B8',
  sepia:    '#6B5C4E',
  mono:     "'JetBrains Mono', monospace",
  serif:    "'Playfair Display', serif",
  corm:     "'Cormorant Garamond', serif",
};

/* ── Shared data ── */
const MES_ES   = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_ES  = ['L','M','X','J','V','S','D'];
const DIAS_FULL = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];

const EVENTS = {
  21: [{ name:'Mimus',           venue:'Sala Principal', time:'23:59', accent: T.tung }],
  22: [{ name:'Olimpo',          venue:'Sala Principal', time:'00:00', accent: T.tung }],
  23: [
    { name:'Nácar',              venue:'Sala Principal', time:'00:30', accent: T.tung },
    { name:'Tardet Closing',     venue:'Sala B',         time:'18:00', accent: T.bordeaux },
  ],
};

/* ── Utils ── */
function cells(year, month) {
  const dow = new Date(year, month, 1).getDay();
  const off = (dow + 6) % 7;
  const dim = new Date(year, month + 1, 0).getDate();
  return [...Array(off).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)];
}

function evs(year, month, day) {
  return year === 2026 && month === 4 && day ? (EVENTS[day] || null) : null;
}

function NavBtn({ children, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: 'none', border: `1px solid ${hov ? T.tung : T.shadow}`, color: hov ? T.tung : T.mist, fontFamily: T.mono, fontSize: '0.7rem', width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 150ms' }}
    >{children}</button>
  );
}

function useMonth(initY = 2026, initM = 4) {
  const [y, setY] = useState(initY);
  const [m, setM] = useState(initM);
  const prev = () => m === 0 ? (setM(11), setY(v => v - 1)) : setM(v => v - 1);
  const next = () => m === 11 ? (setM(0), setY(v => v + 1)) : setM(v => v + 1);
  return { y, m, prev, next };
}


/* ════════════════════════════════════════════════════════════
   CAL 1 — Classic Dark Grid
   Bordered cells, serif header, events inline in cells
   ════════════════════════════════════════════════════════════ */
export function ClassicDarkGrid() {
  const { y, m, prev, next } = useMonth();
  const c = cells(y, m);
  return (
    <div style={{ background: T.void, border: `1px solid ${T.shadow}`, width: '100%', userSelect: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: `1px solid ${T.shadow}` }}>
        <NavBtn onClick={prev}>‹</NavBtn>
        <p style={{ fontFamily: T.serif, fontSize: '1rem', fontWeight: 400, color: T.ghost, letterSpacing: '0.1em', margin: 0, textTransform: 'uppercase' }}>
          {MES_ES[m]} {y}
        </p>
        <NavBtn onClick={next}>›</NavBtn>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', borderBottom: `1px solid ${T.shadow}` }}>
        {DIAS_ES.map((d, i) => (
          <div key={d} style={{ textAlign: 'center', padding: '6px 0', fontFamily: T.mono, fontSize: '0.46rem', letterSpacing: '0.12em', color: i >= 5 ? T.tung : T.smoke }}>
            {d}
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
        {c.map((d, i) => {
          const ev = evs(y, m, d);
          const weekend = [5, 6].includes(i % 7);
          return (
            <div key={i} style={{ minHeight: 68, padding: '6px 7px', borderRight: (i + 1) % 7 !== 0 ? `1px solid ${T.curtain}` : 'none', borderBottom: `1px solid ${T.curtain}`, background: ev ? 'rgba(201,169,110,0.05)' : 'transparent', cursor: d ? 'pointer' : 'default' }}>
              {d && <>
                <span style={{ fontFamily: T.mono, fontSize: '0.6rem', color: ev ? T.tung : weekend ? T.mist : T.smoke, fontWeight: ev ? 600 : 400, display: 'block', marginBottom: 3 }}>{d}</span>
                {ev?.map((e, j) => (
                  <div key={j} style={{ fontFamily: T.mono, fontSize: '0.42rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: e.accent, lineHeight: 1.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {e.name}
                  </div>
                ))}
              </>}
            </div>
          );
        })}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL 2 — Belle Époque (ivory, Cormorant, ornamental)
   ════════════════════════════════════════════════════════════ */
export function BelleEpoqueGrid() {
  const { y, m, prev, next } = useMonth();
  const c = cells(y, m);
  return (
    <div style={{ background: T.ivoire, border: `2px solid ${T.dentelle}`, outline: `1px solid ${T.dentelle}`, outlineOffset: 5, width: '100%', userSelect: 'none' }}>
      <div style={{ textAlign: 'center', padding: '16px 16px 10px', borderBottom: `1px solid ${T.dentelle}`, position: 'relative' }}>
        <button onClick={prev} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: T.sepia, fontSize: '1rem', cursor: 'pointer', fontFamily: T.corm }}>‹</button>
        <p style={{ fontFamily: T.corm, fontSize: '1.5rem', fontWeight: 300, fontStyle: 'italic', color: T.sepia, letterSpacing: '0.04em', margin: 0 }}>
          {MES_ES[m]}
        </p>
        <p style={{ fontFamily: T.mono, fontSize: '0.5rem', letterSpacing: '0.18em', color: T.dentelle, margin: '2px 0 0', textTransform: 'uppercase' }}>{y}</p>
        <button onClick={next} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: T.sepia, fontSize: '1rem', cursor: 'pointer', fontFamily: T.corm }}>›</button>
      </div>
      {/* ornamental rule */}
      <div style={{ textAlign: 'center', padding: '6px 0', fontFamily: T.corm, fontSize: '0.7rem', color: T.dentelle, letterSpacing: '0.2em' }}>◆ ─────────────────── ◆</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', padding: '0 8px 4px' }}>
        {DIAS_FULL.map((d, i) => (
          <div key={d} style={{ textAlign: 'center', padding: '4px 0', fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: i >= 5 ? T.tung : T.sepia }}>
            {d}
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', padding: '0 8px 16px', gap: '2px 0' }}>
        {c.map((d, i) => {
          const ev = evs(y, m, d);
          return (
            <div key={i} style={{ textAlign: 'center', padding: '5px 2px', cursor: d ? 'pointer' : 'default' }}>
              {d && <>
                <div style={{ fontFamily: T.corm, fontSize: '1rem', fontWeight: ev ? 600 : 300, color: ev ? T.void : T.sepia, background: ev ? T.tung : 'transparent', borderRadius: '50%', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>{d}</div>
                {ev && <div style={{ marginTop: 3, fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: T.tung }}>{ev.length > 1 ? `${ev.length} ev.` : ev[0].name.slice(0, 5)}</div>}
              </>}
            </div>
          );
        })}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL 3 — Large Number (dark minimal, huge date numbers)
   ════════════════════════════════════════════════════════════ */
export function LargeNumberGrid() {
  const { y, m, prev, next } = useMonth();
  const c = cells(y, m);
  return (
    <div style={{ background: T.velvet, width: '100%', userSelect: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '14px 18px 10px' }}>
        <p style={{ fontFamily: T.serif, fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 400, color: T.ghost, margin: 0 }}>{MES_ES[m]}</p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <NavBtn onClick={prev}>‹</NavBtn>
          <span style={{ fontFamily: T.mono, fontSize: '0.58rem', color: T.smoke, letterSpacing: '0.1em' }}>{y}</span>
          <NavBtn onClick={next}>›</NavBtn>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', padding: '0 10px 4px' }}>
        {DIAS_ES.map(d => (
          <div key={d} style={{ textAlign: 'center', fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.12em', color: T.shadow, paddingBottom: 4 }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, padding: '0 10px 14px' }}>
        {c.map((d, i) => {
          const ev = evs(y, m, d);
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4px 0', cursor: d ? 'pointer' : 'default' }}>
              <span style={{ fontFamily: T.serif, fontSize: 'clamp(1.1rem,2.5vw,1.6rem)', fontWeight: 400, color: ev ? T.tung : d ? T.mist : 'transparent', lineHeight: 1, position: 'relative' }}>
                {d || '0'}
                {ev && <span style={{ position: 'absolute', bottom: -5, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 2 }}>
                  {ev.map((e, j) => <span key={j} style={{ width: 4, height: 4, borderRadius: '50%', background: e.accent, display: 'block' }}/>)}
                </span>}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL 4 — Brutalist (stark, thick borders, high contrast)
   ════════════════════════════════════════════════════════════ */
export function BrutalistGrid() {
  const { y, m, prev, next } = useMonth();
  const c = cells(y, m);
  return (
    <div style={{ background: '#000', border: '3px solid #fff', width: '100%', userSelect: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '3px solid #fff' }}>
        <button onClick={prev} style={{ background: 'none', border: '2px solid #fff', color: '#fff', fontFamily: T.mono, fontSize: '0.8rem', width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
        <p style={{ fontFamily: T.mono, fontSize: '0.8rem', fontWeight: 700, color: '#fff', letterSpacing: '0.2em', margin: 0, textTransform: 'uppercase' }}>
          {MES_ES[m].slice(0,3).toUpperCase()} · {y}
        </p>
        <button onClick={next} style={{ background: 'none', border: '2px solid #fff', color: '#fff', fontFamily: T.mono, fontSize: '0.8rem', width: 28, height: 28, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', borderBottom: '2px solid #fff' }}>
        {DIAS_ES.map((d, i) => (
          <div key={d} style={{ textAlign: 'center', padding: '6px 0', fontFamily: T.mono, fontSize: '0.5rem', fontWeight: 700, letterSpacing: '0.12em', color: i >= 5 ? T.tung : '#fff', borderRight: i < 6 ? '1px solid #333' : 'none' }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
        {c.map((d, i) => {
          const ev = evs(y, m, d);
          return (
            <div key={i} style={{ minHeight: 60, padding: '5px 6px', borderRight: (i + 1) % 7 !== 0 ? '1px solid #222' : 'none', borderBottom: '1px solid #222', background: ev ? 'rgba(201,169,110,0.12)' : 'transparent', cursor: d ? 'pointer' : 'default' }}>
              {d && <>
                <span style={{ fontFamily: T.mono, fontSize: '0.72rem', fontWeight: 700, color: ev ? T.tung : '#fff', display: 'block' }}>{String(d).padStart(2,'0')}</span>
                {ev && <div style={{ width: '100%', height: 2, background: T.tung, marginTop: 4 }}/>}
                {ev?.map((e, j) => (
                  <div key={j} style={{ fontFamily: T.mono, fontSize: '0.4rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: e.accent, marginTop: 2, lineHeight: 1.3 }}>{e.name}</div>
                ))}
              </>}
            </div>
          );
        })}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL 5 — Week Strip (horizontal 7-day row)
   ════════════════════════════════════════════════════════════ */
export function WeekStrip() {
  const [weekStart, setWeekStart] = useState(new Date(2026, 4, 18)); // Mon 18 May

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return d;
  });

  const prevWeek = () => { const d = new Date(weekStart); d.setDate(d.getDate() - 7); setWeekStart(d); };
  const nextWeek = () => { const d = new Date(weekStart); d.setDate(d.getDate() + 7); setWeekStart(d); };

  const rangeLabel = `${days[0].getDate()} – ${days[6].getDate()} ${MES_ES[days[0].getMonth()]} ${days[0].getFullYear()}`;

  return (
    <div style={{ background: T.stage, border: `1px solid ${T.shadow}`, width: '100%', userSelect: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', borderBottom: `1px solid ${T.shadow}` }}>
        <NavBtn onClick={prevWeek}>‹</NavBtn>
        <p style={{ fontFamily: T.mono, fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: T.mist, margin: 0 }}>{rangeLabel}</p>
        <NavBtn onClick={nextWeek}>›</NavBtn>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 1, padding: 1, background: T.curtain }}>
        {days.map((d, i) => {
          const dayEvs = evs(d.getFullYear(), d.getMonth(), d.getDate());
          const isWknd = i >= 5;
          return (
            <div key={i} style={{ background: T.stage, padding: '12px 10px 14px', minHeight: 100, cursor: 'pointer' }}>
              <div style={{ marginBottom: 8 }}>
                <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: isWknd ? T.tung : T.smoke, margin: '0 0 3px' }}>
                  {DIAS_FULL[i]}
                </p>
                <p style={{ fontFamily: T.serif, fontSize: '1.5rem', fontWeight: 400, color: dayEvs ? T.tung : T.ghost, margin: 0, lineHeight: 1 }}>{d.getDate()}</p>
              </div>
              {dayEvs?.map((e, j) => (
                <div key={j} style={{ background: T.curtain, borderLeft: `2px solid ${e.accent}`, padding: '4px 6px', marginBottom: 3 }}>
                  <p style={{ fontFamily: T.mono, fontSize: '0.42rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: e.accent, margin: '0 0 1px' }}>{e.time}</p>
                  <p style={{ fontFamily: T.mono, fontSize: '0.46rem', letterSpacing: '0.04em', color: T.ghost, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.name}</p>
                  <p style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.04em', color: T.smoke, margin: 0 }}>{e.venue}</p>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   CAL 6 — Agenda List
   ════════════════════════════════════════════════════════════ */
export function AgendaList() {
  const agendaItems = [
    { date: '21 MAY', dow: 'JUE', evs: EVENTS[21] },
    { date: '22 MAY', dow: 'VIE', evs: EVENTS[22] },
    { date: '23 MAY', dow: 'SÁB', evs: EVENTS[23] },
  ];
  return (
    <div style={{ background: T.void, border: `1px solid ${T.shadow}`, width: '100%' }}>
      <div style={{ padding: '12px 18px', borderBottom: `1px solid ${T.shadow}`, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <p style={{ fontFamily: T.serif, fontSize: '1rem', fontWeight: 400, color: T.ghost, margin: 0 }}>Agenda — Mayo 2026</p>
        <p style={{ fontFamily: T.mono, fontSize: '0.48rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.smoke, margin: 0 }}>3 eventos</p>
      </div>
      {agendaItems.map((item, i) => (
        <div key={i}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', borderBottom: `1px solid ${T.curtain}` }}>
            <div style={{ padding: '14px 16px', borderRight: `1px solid ${T.curtain}` }}>
              <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 3px' }}>{item.dow}</p>
              <p style={{ fontFamily: T.serif, fontSize: '0.9rem', color: T.ghost, margin: 0 }}>{item.date}</p>
            </div>
            <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {item.evs.map((e, j) => (
                <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 0', borderBottom: j < item.evs.length - 1 ? `1px solid ${T.curtain}` : 'none' }}>
                  <span style={{ fontFamily: T.mono, fontSize: '0.5rem', letterSpacing: '0.08em', color: e.accent, minWidth: 36 }}>{e.time}</span>
                  <span style={{ fontFamily: T.serif, fontSize: '0.9rem', color: T.ghost, flex: 1 }}>{e.name}</span>
                  <span style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: T.smoke }}>{e.venue}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
      <div style={{ padding: '10px 18px', display: 'flex', justifyContent: 'flex-end' }}>
        <a href="#" style={{ fontFamily: T.mono, fontSize: '0.5rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: T.tung, textDecoration: 'none' }}>Ver agenda completa ›</a>
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   POPUP A — Compact Date Picker
   ════════════════════════════════════════════════════════════ */
export function DatePickerPopup() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const { y, m, prev, next } = useMonth();
  const c = cells(y, m);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setOpen(v => !v)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 40, paddingInline: 18, fontFamily: T.mono, fontSize: '0.62rem', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', background: T.stage, color: selected ? T.tung : T.ghost, border: `1px solid ${open ? T.tung : T.shadow}`, transition: 'all 150ms' }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="3" y="4" width="18" height="18" rx="1"/><path d="M16 2v4M8 2v4M3 10h18"/>
        </svg>
        {selected ? `${selected.d} ${MES_ES[selected.m].slice(0,3)} ${selected.y}` : 'Seleccionar fecha'}
      </button>

      {open && (
        <div onClick={e => e.stopPropagation()}
          style={{ position: 'absolute', top: '100%', left: 0, zIndex: 100, marginTop: 6, background: T.stage, border: `1px solid ${T.shadow}`, padding: 12, width: 230, boxShadow: '0 8px 32px rgba(0,0,0,0.6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <NavBtn onClick={prev}>‹</NavBtn>
            <p style={{ fontFamily: T.mono, fontSize: '0.54rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: T.ghost, margin: 0 }}>{MES_ES[m].slice(0,3)} {y}</p>
            <NavBtn onClick={next}>›</NavBtn>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '1px 0', textAlign: 'center' }}>
            {DIAS_ES.map(d => <div key={d} style={{ fontFamily: T.mono, fontSize: '0.4rem', letterSpacing: '0.1em', color: T.smoke, paddingBottom: 5 }}>{d}</div>)}
            {c.map((d, i) => {
              const ev = evs(y, m, d);
              const isSel = selected && selected.d === d && selected.m === m && selected.y === y;
              return (
                <div key={i}
                  onClick={() => { if (!d) return; setSelected({ d, m, y }); setOpen(false); }}
                  style={{ padding: '4px 0', cursor: d ? 'pointer' : 'default', borderRadius: 2, background: isSel ? T.tung : 'transparent', position: 'relative' }}>
                  {d && <>
                    <span style={{ fontFamily: T.mono, fontSize: '0.54rem', color: isSel ? T.void : ev ? T.tung : T.mist, fontWeight: ev || isSel ? 600 : 400 }}>{d}</span>
                    {ev && !isSel && <span style={{ position: 'absolute', bottom: 1, left: '50%', transform: 'translateX(-50%)', width: 3, height: 3, borderRadius: '50%', background: T.tung, display: 'block' }}/>}
                  </>}
                </div>
              );
            })}
          </div>
          {selected && (
            <button onClick={() => setSelected(null)} style={{ width: '100%', marginTop: 10, padding: '6px 0', background: 'none', border: `1px solid ${T.shadow}`, color: T.smoke, fontFamily: T.mono, fontSize: '0.48rem', letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer' }}>Limpiar selección</button>
          )}
        </div>
      )}
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   POPUP B — Month Poster (full-screen calendar overlay)
   ════════════════════════════════════════════════════════════ */
export function MonthPosterPopup() {
  const [open, setOpen] = useState(false);
  const { y, m, prev, next } = useMonth();
  const c = cells(y, m);
  return (
    <>
      <button onClick={() => setOpen(true)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 40, paddingInline: 18, fontFamily: T.mono, fontSize: '0.62rem', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', background: T.velvet, color: T.ghost, border: `1px solid ${T.shadow}`, transition: 'border-color 150ms' }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="1"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
        Vista mensual
      </button>

      {open && (
        <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 9001, background: 'rgba(9,8,7,0.94)', backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(16px,4vw,48px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 860, background: T.void, border: `1px solid ${T.shadow}` }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 28px', borderBottom: `1px solid ${T.shadow}` }}>
              <NavBtn onClick={prev}>‹</NavBtn>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontFamily: T.serif, fontSize: 'clamp(1.5rem,3vw,2.2rem)', fontWeight: 400, color: T.ghost, margin: 0, letterSpacing: '0.06em' }}>{MES_ES[m]}</p>
                <p style={{ fontFamily: T.mono, fontSize: '0.52rem', letterSpacing: '0.18em', color: T.smoke, margin: '2px 0 0', textTransform: 'uppercase' }}>{y}</p>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <NavBtn onClick={next}>›</NavBtn>
                <button onClick={() => setOpen(false)} style={{ ...{width:30,height:30,background:'none',border:`1px solid ${T.shadow}`,color:T.smoke,cursor:'pointer',fontFamily:T.mono,fontSize:'0.9rem',display:'flex',alignItems:'center',justifyContent:'center'} }}>×</button>
              </div>
            </div>
            {/* Day names */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', borderBottom: `1px solid ${T.shadow}` }}>
              {DIAS_FULL.map((d, i) => (
                <div key={d} style={{ textAlign: 'center', padding: '8px 0', fontFamily: T.mono, fontSize: '0.48rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: i >= 5 ? T.tung : T.smoke }}>{d}</div>
              ))}
            </div>
            {/* Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)' }}>
              {c.map((d, i) => {
                const ev = evs(y, m, d);
                return (
                  <div key={i} style={{ minHeight: 90, padding: '10px 12px', borderRight: (i+1)%7!==0 ? `1px solid ${T.curtain}` : 'none', borderBottom: `1px solid ${T.curtain}`, background: ev ? 'rgba(201,169,110,0.04)' : 'transparent', cursor: d ? 'pointer' : 'default' }}>
                    {d && <>
                      <span style={{ fontFamily: T.mono, fontSize: '0.65rem', color: ev ? T.tung : T.smoke, fontWeight: ev ? 600 : 400, display: 'block', marginBottom: 6 }}>{d}</span>
                      {ev?.map((e, j) => (
                        <div key={j} style={{ padding: '3px 6px', background: T.curtain, borderLeft: `2px solid ${e.accent}`, marginBottom: 3 }}>
                          <p style={{ fontFamily: T.mono, fontSize: '0.42rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: e.accent, margin: '0 0 1px' }}>{e.time}</p>
                          <p style={{ fontFamily: T.mono, fontSize: '0.46rem', color: T.ghost, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.name}</p>
                        </div>
                      ))}
                    </>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}


/* ════════════════════════════════════════════════════════════
   POPUP C — Agenda Drawer (upcoming events list overlay)
   ════════════════════════════════════════════════════════════ */
export function AgendaDrawerPopup() {
  const [open, setOpen] = useState(false);
  const items = [
    { date: '21 MAY', dow: 'JUE', ev: EVENTS[21] },
    { date: '22 MAY', dow: 'VIE', ev: EVENTS[22] },
    { date: '23 MAY', dow: 'SÁB', ev: EVENTS[23] },
  ];
  return (
    <>
      <button onClick={() => setOpen(true)}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 40, paddingInline: 18, fontFamily: T.mono, fontSize: '0.62rem', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', cursor: 'pointer', background: T.bordeaux, color: '#EDD98A', border: 'none', transition: 'opacity 150ms' }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
        Ver agenda
      </button>

      {open && (
        <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 9001, background: 'rgba(9,8,7,0.82)', backdropFilter: 'blur(10px)', display: 'flex', justifyContent: 'flex-end' }}>
          <div onClick={e => e.stopPropagation()} style={{ width: 'min(440px,100%)', height: '100%', background: T.stage, borderLeft: `1px solid ${T.shadow}`, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
            {/* Drawer header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 24px', borderBottom: `1px solid ${T.shadow}`, flexShrink: 0 }}>
              <div>
                <p style={{ fontFamily: T.mono, fontSize: '0.5rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 4px' }}>Próximas fechas</p>
                <p style={{ fontFamily: T.serif, fontSize: '1.2rem', fontWeight: 400, color: T.ghost, margin: 0 }}>Mayo 2026</p>
              </div>
              <button onClick={() => setOpen(false)} style={{ background: 'none', border: `1px solid ${T.shadow}`, color: T.smoke, width: 32, height: 32, cursor: 'pointer', fontFamily: T.mono, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
            </div>
            {/* Items */}
            {items.map((item, i) => (
              <div key={i} style={{ borderBottom: `1px solid ${T.curtain}` }}>
                <div style={{ padding: '12px 24px 4px', display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontFamily: T.mono, fontSize: '0.5rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: T.tung }}>{item.dow}</span>
                  <span style={{ fontFamily: T.mono, fontSize: '0.5rem', letterSpacing: '0.08em', color: T.smoke }}>{item.date}</span>
                </div>
                {item.ev.map((e, j) => (
                  <a key={j} href="#" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 24px', textDecoration: 'none', borderTop: j > 0 ? `1px solid ${T.curtain}` : 'none' }}>
                    <div>
                      <p style={{ fontFamily: T.serif, fontSize: '1.1rem', fontWeight: 400, color: T.ghost, margin: '0 0 3px' }}>{e.name}</p>
                      <p style={{ fontFamily: T.mono, fontSize: '0.48rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: T.smoke, margin: 0 }}>{e.venue} · {e.time}</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <span style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: e.accent, border: `1px solid ${e.accent}`, padding: '2px 6px' }}>Entradas</span>
                    </div>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}


/* ════════════════════════════════════════════════════════════
   ROOT — Calendars showcase
   ════════════════════════════════════════════════════════════ */
export default function Calendars() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>

      {/* Standalone calendars — grid of 3 */}
      <div>
        <p style={{ fontFamily: T.mono, fontSize: '0.52rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 20px' }}>Calendarios independientes</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
          <CopyItem label="01 · Classic Dark"><ClassicDarkGrid/></CopyItem>
          <CopyItem label="02 · Belle Époque"><BelleEpoqueGrid/></CopyItem>
          <CopyItem label="03 · Large Numbers"><LargeNumberGrid/></CopyItem>
        </div>
      </div>

      {/* Brutalist + Week strip */}
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
          <CopyItem label="04 · Brutalist"><BrutalistGrid/></CopyItem>
          <CopyItem label="05 · Week Strip"><WeekStrip/></CopyItem>
        </div>
      </div>

      {/* Agenda list */}
      <CopyItem label="06 · Agenda / List" style={{ maxWidth: 560 }}><AgendaList/></CopyItem>

      {/* Popup triggers */}
      <div>
        <p style={{ fontFamily: T.mono, fontSize: '0.52rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 20px' }}>Popups</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <CopyItem label="07 · Date Picker"><DatePickerPopup/></CopyItem>
          <CopyItem label="08 · Month Poster"><MonthPosterPopup/></CopyItem>
          <CopyItem label="09 · Agenda Drawer"><AgendaDrawerPopup/></CopyItem>
        </div>
      </div>

    </div>
  );
}

const metaLabel = {
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: '0.48rem',
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: '#3D3A35',
  margin: '0 0 8px',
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
      <p style={metaLabel}>{label}</p>
      <div style={{ position: 'relative' }}>
        <div ref={innerRef}>{children}</div>
        <CopyBtn getEl={() => innerRef.current} isLight={isLight}/>
      </div>
    </div>
  );
}
