import { useState, useRef } from 'react';

/* ── Tokens ── */
const T = {
  void:    '#0F0F0F', velvet:  '#141210', stage:   '#1A1814',
  curtain: '#23201B', shadow:  '#3D3A35', smoke:   '#6A665E',
  mist:    '#9E9A90', ghost:   '#EDEAE2', tung:    '#C9A96E',
  bordeaux:'#8B1C3A', ivoire:  '#FAF8F2',
  mono:    "'JetBrains Mono', monospace",
  serif:   "'Playfair Display', serif",
  corm:    "'Cormorant Garamond', serif",
};

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS  = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];

function buildCells(y, m) {
  const dow = new Date(y, m, 1).getDay();
  const dim = new Date(y, m + 1, 0).getDate();
  return [...Array(dow).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)];
}

function useMonth(iy = 2026, im = 4) {
  const [y, setY] = useState(iy);
  const [m, setM] = useState(im);
  const prev = () => m === 0 ? (setM(11), setY(v => v - 1)) : setM(v => v - 1);
  const next = () => m === 11 ? (setM(0), setY(v => v + 1)) : setM(v => v + 1);
  return { y, m, prev, next };
}

const EVENTS = {
  9:  [{ name: 'Obertura',       genre: 'Jazz · Orquestra',   venue: 'Sala Principal', time: '21:00', close: '00:30', age: '+18', price: '18 €',  soldOut: false, image: '/referencia/mock-event-1.webp' }],
  15: [{ name: 'Club Night',     genre: 'House · Techno',     venue: 'El Club',        time: '01:00', close: '07:00', age: '+21', price: '12 €',  soldOut: false, image: '/referencia/mock-event-2.webp' }],
  16: [{ name: 'Jazz Session',   genre: 'Jazz · Swing',       venue: 'Sala B',         time: '21:00', close: '01:00', age: '+18', price: 'Libre', soldOut: false, image: '/referencia/mock-event-3.webp' }],
  21: [{ name: 'Mimus',          genre: 'Techno · Minimal',   venue: 'Sala Principal', time: '23:59', close: '05:00', age: '+21', price: '20 €',  soldOut: false, image: '/referencia/mock-event-1.webp' }],
  22: [{ name: 'Olimpo',         genre: 'House · Electronic', venue: 'Sala Principal', time: '00:00', close: '06:00', age: '+25', price: '25 €',  soldOut: true,  image: '/referencia/mock-event-2.webp' }],
  23: [
    { name: 'Nácar',             genre: 'Deep House',          venue: 'Sala Principal', time: '00:30', close: '06:00', age: '+18', price: '18 €',  soldOut: false, image: '/referencia/mock-event-3.webp' },
    { name: 'Tardet',            genre: 'Pop · Dance',         venue: 'Sala B',         time: '18:00', close: '23:30', age: '+18', price: '16 €',  soldOut: false, image: '/referencia/mock-event-4.webp' },
  ],
  29: [{ name: 'Obertura Estiu', genre: 'Orquestra',           venue: 'Sala Principal', time: '21:00', close: '03:00', age: '+18', price: '22 €',  soldOut: false, image: '/referencia/mock-event-4.webp' }],
  30: [{ name: 'Club Closing',   genre: 'Techno · Ambient',   venue: 'El Club',        time: '00:00', close: '07:00', age: '+25', price: '15 €',  soldOut: false, image: '/referencia/mock-event-1.webp' }],
};

/* ── Shared: nav arrow button ── */
function NavBtn({ onClick, label }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        background: 'none', border: `1px solid ${h ? T.tung : T.shadow}`,
        color: h ? T.tung : T.smoke, fontFamily: T.mono, fontSize: '1.1rem',
        width: 40, height: 40, cursor: 'pointer', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'color 150ms, border-color 150ms',
      }}>
      {label}
    </button>
  );
}

/* ── Shared: CTA button ── */
function BtnCTA({ onClick, children, variant = 'ghost' }) {
  const [h, setH] = useState(false);
  const bg = variant === 'ghost' ? (h ? '#DDDAD2' : T.ghost) : (h ? T.tung : 'transparent');
  const color = variant === 'ghost' ? T.void : (h ? T.void : T.tung);
  const border = variant === 'ghost' ? 'none' : `1px solid ${T.tung}`;
  return (
    <button onClick={onClick}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        padding: '14px 32px', background: bg, border, color,
        fontFamily: T.mono, fontSize: '0.6rem', fontWeight: 600,
        letterSpacing: '0.18em', textTransform: 'uppercase', cursor: 'pointer',
        transition: 'background 150ms, color 150ms',
      }}>
      {children}
    </button>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 1 — Immersive Grid
   Full-width photo-circle grid. Click any event day to
   expand a full-width event detail panel below.
   ════════════════════════════════════════════════════════════ */
export function CalGrid() {
  const { y, m, prev, next } = useMonth();
  const [sel, setSel] = useState(21);
  const [evIdx, setEvIdx] = useState(0);
  const [hovDay, setHovDay] = useState(null);
  const cells = buildCells(y, m);
  const evList = sel ? EVENTS[sel] : null;
  const ev = evList ? evList[evIdx] : null;

  const handleDay = (day) => {
    if (sel === day) { setSel(null); } else { setSel(day); setEvIdx(0); }
  };

  return (
    <div style={{ background: T.void }}>
      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40,
        padding: '36px 32px',
        borderBottom: `1px solid ${T.curtain}`,
      }}>
        <NavBtn onClick={prev} label="←"/>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 6px' }}>
            Luz de Gas · Barcelona
          </p>
          <h2 style={{ fontFamily: T.serif, fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', fontWeight: 400, color: T.ghost, margin: 0, letterSpacing: '0.04em' }}>
            {MESES[m]} {y}
          </h2>
        </div>
        <NavBtn onClick={next} label="→"/>
      </div>

      {/* ── Calendar grid ── */}
      <div style={{ padding: '28px clamp(12px, 4vw, 56px)', maxWidth: 900, margin: '0 auto' }}>
        {/* Day headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 6 }}>
          {DIAS.map((d, i) => (
            <div key={d} style={{
              textAlign: 'center', padding: '4px 0',
              fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.16em',
              color: i === 0 || i === 6 ? T.tung : T.smoke,
            }}>{d}</div>
          ))}
        </div>

        {/* Cells */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
          {cells.map((day, i) => {
            if (!day) return <div key={i} style={{ aspectRatio: '1/1' }}/>;
            const ev = EVENTS[day];
            const isSel = sel === day;
            const isHov = hovDay === day;

            if (ev) return (
              <button key={i}
                onMouseEnter={() => setHovDay(day)} onMouseLeave={() => setHovDay(null)}
                onClick={() => handleDay(day)}
                style={{
                  background: 'none', border: 'none', padding: '3px',
                  cursor: 'pointer', aspectRatio: '1/1', position: 'relative',
                  display: 'block', width: '100%',
                }}>
                <div style={{
                  borderRadius: '50%', overflow: 'hidden', width: '100%', height: '100%',
                  position: 'relative',
                  outline: `2px solid ${isSel ? T.tung : isHov ? T.smoke : 'transparent'}`,
                  outlineOffset: 2,
                  transition: 'outline-color 150ms',
                }}>
                  <img src={ev[0].image} alt={ev[0].name} style={{
                    width: '100%', height: '100%', objectFit: 'cover',
                    display: 'block', position: 'absolute', inset: 0,
                  }}/>
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: isSel ? 'rgba(0,0,0,0.1)' : 'rgba(0,0,0,0.4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'background 150ms',
                  }}>
                    <span style={{
                      fontFamily: T.mono, fontWeight: 700, color: 'white',
                      fontSize: 'clamp(0.55rem, 2vw, 0.95rem)',
                    }}>{day}</span>
                  </div>
                </div>
                {ev.length > 1 && (
                  <span style={{
                    position: 'absolute', top: 5, right: 5, width: 7, height: 7,
                    borderRadius: '50%', background: T.tung, display: 'block',
                  }}/>
                )}
              </button>
            );

            return (
              <div key={i} style={{
                aspectRatio: '1/1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: T.mono, color: T.shadow,
                fontSize: 'clamp(0.44rem, 1.5vw, 0.68rem)',
              }}>{day}</div>
            );
          })}
        </div>
      </div>

      {/* ── Event panel ── */}
      <div style={{ borderTop: `1px solid ${T.curtain}`, minHeight: 320 }}>
        {ev ? (
          <div style={{ display: 'flex', minHeight: 320 }}>
            {/* Photo */}
            <div style={{ width: '42%', flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
              <img src={ev.image} alt={ev.name} style={{
                width: '100%', height: '100%', objectFit: 'cover',
                display: 'block', position: 'absolute', inset: 0,
              }}/>
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(100deg, transparent 50%, rgba(26,24,20,1) 100%)',
              }}/>
            </div>

            {/* Info */}
            <div style={{
              flex: 1, background: T.stage, padding: 'clamp(28px,4vw,56px) clamp(28px,5vw,72px)',
              display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 0,
            }}>
              {/* Multi-event tabs */}
              {evList.length > 1 && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                  {evList.map((e, j) => (
                    <button key={j} onClick={() => setEvIdx(j)} style={{
                      background: evIdx === j ? T.tung : 'transparent',
                      border: `1px solid ${evIdx === j ? T.tung : T.shadow}`,
                      color: evIdx === j ? T.void : T.smoke,
                      fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.14em',
                      textTransform: 'uppercase', padding: '4px 12px', cursor: 'pointer',
                      transition: 'all 150ms',
                    }}>{e.name}</button>
                  ))}
                </div>
              )}

              <p style={{ fontFamily: T.mono, fontSize: '0.4rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: T.tung, margin: '0 0 10px' }}>
                {ev.genre}
              </p>
              <h2 style={{ fontFamily: T.serif, fontSize: 'clamp(1.6rem,4vw,3rem)', fontWeight: 400, color: T.ghost, margin: '0 0 24px', lineHeight: 1.05 }}>
                {ev.name}
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 40px', marginBottom: 32 }}>
                {[
                  ['Fecha', `${sel} ${MESES[m]} ${y}`],
                  ['Horario', `${ev.time} — ${ev.close}`],
                  ['Sala', ev.venue],
                  ['Edad', ev.age],
                ].map(([l, v]) => (
                  <div key={l}>
                    <p style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 4px' }}>{l}</p>
                    <p style={{ fontFamily: T.mono, fontSize: '0.52rem', color: T.ghost, margin: 0 }}>{v}</p>
                  </div>
                ))}
              </div>
              <BtnCTA>Comprar Entrada</BtnCTA>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 200 }}>
            <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.14em', color: T.shadow }}>
              Selecciona un día con evento
            </p>
          </div>
        )}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 2 — Split Editorial
   Left: compact photo-circle calendar.
   Right: full-bleed event hero — always showing the
   selected event with photo, details and ticket CTA.
   ════════════════════════════════════════════════════════════ */
export function CalSplit() {
  const { y, m, prev, next } = useMonth();
  const [sel, setSel] = useState(22);
  const [hovDay, setHovDay] = useState(null);
  const cells = buildCells(y, m);
  const ev = sel ? (EVENTS[sel] || [])[0] : null;

  const eventDays = Object.entries(EVENTS)
    .map(([d, evs]) => ({ day: Number(d), ev: evs[0] }))
    .sort((a, b) => a.day - b.day);

  return (
    <div style={{ display: 'flex', minHeight: '92vh', background: T.void }}>

      {/* ── Left: Calendar panel ── */}
      <div style={{
        width: 'clamp(300px, 30vw, 400px)', flexShrink: 0,
        background: T.velvet, borderRight: `1px solid ${T.curtain}`,
        display: 'flex', flexDirection: 'column',
        overflowY: 'auto',
      }}>
        {/* Month header */}
        <div style={{
          padding: '24px 20px', borderBottom: `1px solid ${T.curtain}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <NavBtn onClick={prev} label="‹"/>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontFamily: T.mono, fontSize: '0.34rem', letterSpacing: '0.2em', color: T.smoke, margin: '0 0 3px', textTransform: 'uppercase' }}>
              Luz de Gas
            </p>
            <p style={{ fontFamily: T.serif, fontSize: '1.1rem', fontWeight: 400, color: T.ghost, margin: 0, letterSpacing: '0.04em' }}>
              {MESES[m]} {y}
            </p>
          </div>
          <NavBtn onClick={next} label="›"/>
        </div>

        {/* Calendar */}
        <div style={{ padding: '16px 16px 8px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
            {DIAS.map((d, i) => (
              <div key={d} style={{
                textAlign: 'center', fontFamily: T.mono, fontSize: '0.32rem',
                letterSpacing: '0.1em', color: i === 0 || i === 6 ? T.tung : T.smoke,
                padding: '3px 0',
              }}>{d[0]}</div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px' }}>
            {cells.map((day, i) => {
              if (!day) return <div key={i} style={{ aspectRatio: '1/1' }}/>;
              const ev = EVENTS[day];
              const isSel = sel === day;
              const isHov = hovDay === day;

              if (ev) return (
                <button key={i}
                  onMouseEnter={() => setHovDay(day)} onMouseLeave={() => setHovDay(null)}
                  onClick={() => setSel(day)}
                  style={{
                    background: 'none', border: 'none', padding: '2px',
                    cursor: 'pointer', aspectRatio: '1/1', display: 'block', width: '100%',
                  }}>
                  <div style={{
                    borderRadius: '50%', overflow: 'hidden', width: '100%', height: '100%',
                    position: 'relative',
                    outline: `2px solid ${isSel ? T.tung : isHov ? T.smoke : 'transparent'}`,
                    outlineOffset: 1.5, transition: 'outline-color 150ms',
                  }}>
                    <img src={ev[0].image} alt={ev[0].name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', position: 'absolute', inset: 0 }}/>
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: isSel ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0.42)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'background 150ms',
                    }}>
                      <span style={{ fontFamily: T.mono, fontWeight: 700, color: 'white', fontSize: '0.6rem' }}>{day}</span>
                    </div>
                  </div>
                </button>
              );

              return (
                <div key={i} style={{
                  aspectRatio: '1/1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: T.mono, fontSize: '0.5rem', color: T.shadow,
                }}>{day}</div>
              );
            })}
          </div>
        </div>

        {/* Upcoming events list */}
        <div style={{ borderTop: `1px solid ${T.curtain}`, padding: '12px 16px 20px', flex: 1 }}>
          <p style={{ fontFamily: T.mono, fontSize: '0.34rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 10px' }}>
            Próximos eventos
          </p>
          {eventDays.map(({ day, ev }) => (
            <button key={day} onClick={() => setSel(day)}
              style={{
                width: '100%', background: sel === day ? T.curtain : 'transparent',
                border: 'none', borderLeft: `2px solid ${sel === day ? T.tung : 'transparent'}`,
                padding: '8px 10px', cursor: 'pointer', display: 'flex', gap: 10,
                alignItems: 'center', transition: 'background 150ms',
                marginBottom: 2,
              }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                <img src={ev.image} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}/>
              </div>
              <div style={{ textAlign: 'left', minWidth: 0 }}>
                <p style={{ fontFamily: T.serif, fontSize: '0.7rem', color: sel === day ? T.ghost : T.mist, margin: 0, fontWeight: 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.name}</p>
                <p style={{ fontFamily: T.mono, fontSize: '0.36rem', color: T.smoke, margin: 0, letterSpacing: '0.06em' }}>{day} Mayo · {ev.time}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Right: Event hero ── */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {ev ? (
          <>
            <img src={ev.image} alt={ev.name} style={{
              width: '100%', height: '100%', objectFit: 'cover',
              display: 'block', position: 'absolute', inset: 0,
            }}/>
            {/* Gradient overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(9,8,7,0.96) 0%, rgba(9,8,7,0.6) 45%, rgba(9,8,7,0.15) 100%)',
            }}/>
            {/* Top badge */}
            <div style={{ position: 'absolute', top: 28, right: 32 }}>
              <span style={{
                fontFamily: T.mono, fontSize: '0.4rem', letterSpacing: '0.14em',
                color: T.void, background: T.tung, padding: '4px 10px',
              }}>{ev.age}</span>
            </div>
            {/* Bottom content */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 'clamp(32px,5vw,56px) clamp(32px,6vw,72px)' }}>
              <p style={{ fontFamily: T.mono, fontSize: '0.42rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: T.tung, margin: '0 0 12px' }}>
                {ev.genre}
              </p>
              <h1 style={{ fontFamily: T.serif, fontSize: 'clamp(2.4rem,7vw,5rem)', fontWeight: 400, color: T.ghost, margin: '0 0 28px', lineHeight: 0.95, letterSpacing: '0.01em' }}>
                {ev.name}
              </h1>
              <div style={{ display: 'flex', gap: '16px 48px', flexWrap: 'wrap', marginBottom: 36 }}>
                {[
                  [`${sel} ${MESES[m]} ${y}`, 'Fecha'],
                  [`${ev.time} — ${ev.close}`, 'Horario'],
                  [ev.venue, 'Sala'],
                ].map(([v, l]) => (
                  <div key={l}>
                    <p style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 4px' }}>{l}</p>
                    <p style={{ fontFamily: T.mono, fontSize: '0.58rem', color: T.ghost, margin: 0 }}>{v}</p>
                  </div>
                ))}
              </div>
              <BtnCTA>Comprar Entrada</BtnCTA>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.14em', color: T.shadow }}>
              Selecciona un evento
            </p>
          </div>
        )}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 3 — Event Posters
   Compact photo-circle mini-calendar for month overview.
   Below: event poster cards (2-col grid) — events as the
   primary focus, calendar as a navigation aid.
   ════════════════════════════════════════════════════════════ */
/* ── Poster card for CalPosters — extracted so it can own its own ref for copy ── */
function PostersCard({ ev, m, isHov, onEnter, onLeave }) {
  const ref = useRef(null);
  return (
    <div ref={ref}
      onMouseEnter={onEnter} onMouseLeave={onLeave}
      style={{
        position: 'relative', aspectRatio: '2/3', overflow: 'hidden',
        cursor: 'pointer',
        outline: isHov ? `1px solid ${T.tung}` : '1px solid transparent',
        transition: 'outline-color 200ms',
      }}>
      <CopyMicro getEl={() => ref.current} />
      <img src={ev.image} alt={ev.name} style={{
        width: '100%', height: '100%', objectFit: 'cover', display: 'block',
        transform: isHov ? 'scale(1.03)' : 'scale(1)',
        transition: 'transform 400ms ease',
      }}/>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to top, rgba(9,8,7,0.97) 0%, rgba(9,8,7,0.5) 40%, rgba(9,8,7,0.1) 100%)',
      }}/>
      <div style={{ position: 'absolute', top: 16, left: 16, background: T.tung, padding: '6px 10px', textAlign: 'center' }}>
        <p style={{ fontFamily: T.serif, fontSize: '1.4rem', fontWeight: 400, color: T.void, margin: 0, lineHeight: 1 }}>{ev.day}</p>
        <p style={{ fontFamily: T.mono, fontSize: '0.36rem', fontWeight: 700, letterSpacing: '0.1em', color: T.void, margin: '1px 0 0', textTransform: 'uppercase' }}>{MESES[m].slice(0,3)}</p>
      </div>
      <div style={{ position: 'absolute', top: 16, right: 16 }}>
        <span style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.1em', color: T.ghost, background: 'rgba(9,8,7,0.6)', padding: '3px 8px', border: `1px solid ${T.shadow}` }}>
          {ev.age}
        </span>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 20px 24px' }}>
        <p style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: T.tung, margin: '0 0 8px' }}>{ev.genre}</p>
        <h3 style={{ fontFamily: T.serif, fontSize: 'clamp(1.4rem, 3vw, 1.9rem)', fontWeight: 400, color: T.ghost, margin: '0 0 6px', lineHeight: 1.05 }}>{ev.name}</h3>
        <p style={{ fontFamily: T.mono, fontSize: '0.42rem', color: T.mist, margin: '0 0 16px', letterSpacing: '0.06em' }}>{ev.venue} · {ev.time}</p>
        <BtnCTA variant="outline">Entradas</BtnCTA>
      </div>
    </div>
  );
}

/* Reusable inline copy button — calls window._ldgCalCopy exposed by the page */
function CopyMicro({ getEl, isLight }) {
  const [lbl, setLbl] = useState('Copy SVG');
  const [busy, setBusy] = useState(false);
  function onClick(e) {
    e.stopPropagation();
    const el = getEl();
    if (!el || !window._ldgCalCopy || busy) return;
    setBusy(true); setLbl('…');
    const fakBtn = { textContent: '', dataset: {}, classList: { add() {}, remove() {} }, disabled: false };
    window._ldgCalCopy(el, fakBtn).then(() => {
      setLbl('SVG!'); setTimeout(() => { setLbl('Copy SVG'); setBusy(false); }, 2400);
    }).catch(() => {
      setLbl('Error'); setTimeout(() => { setLbl('Copy SVG'); setBusy(false); }, 2400);
    });
  }
  return (
    <button onClick={onClick} className={'copy-micro' + (isLight ? ' is-light' : '')}>
      {lbl}
    </button>
  );
}

export function CalPosters() {
  const { y, m, prev, next } = useMonth();
  const [sel, setSel] = useState(null);
  const [hovCard, setHovCard] = useState(null);
  const cells = buildCells(y, m);
  const rootRef = useRef(null);

  const eventDays = Object.entries(EVENTS)
    .map(([d, evs]) => evs.map(e => ({ day: Number(d), ...e })))
    .flat()
    .sort((a, b) => a.day - b.day);

  return (
    <div ref={rootRef} style={{ background: T.void }}>
      {/* ── Mini calendar header ── */}
      <div style={{ borderBottom: `1px solid ${T.curtain}`, padding: '32px clamp(16px,5vw,64px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 32, marginBottom: 20 }}>
          <NavBtn onClick={prev} label="←"/>
          <div>
            <p style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.2em', color: T.smoke, margin: '0 0 3px', textTransform: 'uppercase' }}>Programación</p>
            <h2 style={{ fontFamily: T.serif, fontSize: '1.8rem', fontWeight: 400, color: T.ghost, margin: 0, letterSpacing: '0.03em' }}>{MESES[m]} {y}</h2>
          </div>
          <NavBtn onClick={next} label="→"/>
        </div>

        {/* Mini grid */}
        <div style={{ maxWidth: 580, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}>
          {DIAS.map((d, i) => (
            <div key={d} style={{
              textAlign: 'center', fontFamily: T.mono, fontSize: '0.32rem',
              letterSpacing: '0.1em', color: i === 0 || i === 6 ? T.tung : T.smoke,
              marginBottom: 3,
            }}>{d[0]}</div>
          ))}
          {cells.map((day, i) => {
            if (!day) return <div key={i} style={{ aspectRatio: '1/1' }}/>;
            const ev = EVENTS[day];
            const isSel = sel === day;
            if (ev) return (
              <button key={i} onClick={() => setSel(isSel ? null : day)}
                style={{
                  background: 'none', border: 'none', padding: '2px',
                  cursor: 'pointer', aspectRatio: '1/1', display: 'block', width: '100%',
                }}>
                <div style={{
                  borderRadius: '50%', overflow: 'hidden', width: '100%', height: '100%',
                  position: 'relative',
                  outline: `2px solid ${isSel ? T.tung : 'transparent'}`,
                  outlineOffset: 1.5,
                }}>
                  <img src={ev[0].image} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', position: 'absolute', inset: 0 }}/>
                  <div style={{
                    position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ fontFamily: T.mono, fontWeight: 700, color: 'white', fontSize: '0.52rem' }}>{day}</span>
                  </div>
                </div>
              </button>
            );
            return (
              <div key={i} style={{
                aspectRatio: '1/1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: T.mono, fontSize: '0.48rem', color: T.shadow,
              }}>{day}</div>
            );
          })}
        </div>
      </div>

      {/* ── Event poster cards ── */}
      <div style={{ padding: '40px clamp(16px,5vw,64px) 64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, position: 'relative' }}>
          <p style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.22em', textTransform: 'uppercase', color: T.smoke, margin: 0 }}>
            {eventDays.length} eventos este mes
          </p>
          <CopyMicro getEl={() => rootRef.current} />
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 20,
        }}>
          {eventDays.map((ev, i) => {
            const isHov = hovCard === i;
            return (
              <PostersCard key={i} ev={ev} m={m} isHov={isHov}
                onEnter={() => setHovCard(i)} onLeave={() => setHovCard(null)} />
            );
          })}
        </div>
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 4 — Week Schedule
   Month shown as week rows. Every event day displays its
   photo circle + name + venue + time inline — zero clicks
   needed to understand what's on. Clicking a cell opens
   a full-detail strip below the calendar.
   ════════════════════════════════════════════════════════════ */
export function CalWeek() {
  const { y, m, prev, next } = useMonth();
  const [selDay, setSelDay] = useState(21);
  const [hovDay, setHovDay] = useState(null);
  const cells = buildCells(y, m);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const selEvList = selDay ? EVENTS[selDay] : null;
  const [evIdx, setEvIdx] = useState(0);
  const selEv = selEvList ? selEvList[evIdx] : null;

  // Venue → color accent
  const venueColor = v => v === 'El Club' ? T.bordeaux : v === 'Sala B' ? T.mist : T.tung;

  return (
    <div style={{ background: T.void }}>

      {/* ── Header ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '28px clamp(16px,4vw,48px)',
        borderBottom: `1px solid ${T.curtain}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <NavBtn onClick={prev} label="←"/>
          <div>
            <p style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.2em', color: T.smoke, margin: '0 0 3px', textTransform: 'uppercase' }}>Programación</p>
            <h2 style={{ fontFamily: T.serif, fontSize: 'clamp(1.4rem,3vw,2rem)', fontWeight: 400, color: T.ghost, margin: 0 }}>{MESES[m]} {y}</h2>
          </div>
          <NavBtn onClick={next} label="→"/>
        </div>
        {/* Venue legend */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {['Sala Principal', 'Sala B', 'El Club'].map(v => (
            <div key={v} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: venueColor(v) }}/>
              <span style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.1em', color: T.smoke }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Day-name headers ── */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
        borderBottom: `1px solid ${T.curtain}`,
      }}>
        {DIAS.map((d, i) => (
          <div key={d} style={{
            textAlign: 'center', padding: '8px 4px',
            fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.14em',
            color: i === 0 || i === 6 ? T.tung : T.smoke,
            borderRight: i < 6 ? `1px solid ${T.curtain}` : 'none',
          }}>{d}</div>
        ))}
      </div>

      {/* ── Week rows ── */}
      {weeks.map((week, wi) => {
        const hasEvents = week.some(d => d && EVENTS[d]);
        return (
          <div key={wi} style={{ borderBottom: `1px solid ${T.curtain}` }}>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
              minHeight: hasEvents ? 148 : 52,
            }}>
              {week.map((day, di) => {
                const ev = day ? EVENTS[day] : null;
                const isSel = selDay === day;
                const isHov = hovDay === day;
                const vCol = ev ? venueColor(ev[0].venue) : 'transparent';

                return (
                  <div key={di} style={{
                    borderRight: di < 6 ? `1px solid ${T.curtain}` : 'none',
                    padding: hasEvents ? '10px 6px' : '0',
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    background: isSel ? `${T.curtain}` : 'transparent',
                    cursor: ev ? 'pointer' : 'default',
                    transition: 'background 150ms',
                    position: 'relative',
                    gap: 5,
                  }}
                    onClick={() => { if (ev) { setSelDay(isSel ? null : day); setEvIdx(0); } }}
                    onMouseEnter={() => ev && setHovDay(day)}
                    onMouseLeave={() => setHovDay(null)}>

                    {/* Venue color bar on top */}
                    {ev && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: vCol }}/>}

                    {ev ? (
                      <>
                        {/* Photo circle with day number inside (A.4) */}
                        <div style={{
                          width: 'clamp(40px,7vw,60px)', aspectRatio: '1/1',
                          borderRadius: '50%', overflow: 'hidden', position: 'relative', flexShrink: 0,
                          outline: `2px solid ${isSel ? vCol : isHov ? T.smoke : 'transparent'}`,
                          outlineOffset: 2, transition: 'outline-color 150ms',
                        }}>
                          <img src={ev[0].image} alt={ev[0].name} style={{
                            width: '100%', height: '100%', objectFit: 'cover',
                            display: 'block', position: 'absolute', inset: 0,
                          }}/>
                          <div style={{
                            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.38)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            <span style={{ fontFamily: T.mono, fontWeight: 700, color: 'white', fontSize: 'clamp(0.5rem,1.5vw,0.75rem)' }}>{day}</span>
                          </div>
                        </div>
                        {/* Name */}
                        <p style={{
                          fontFamily: T.serif, fontSize: 'clamp(0.55rem,1.4vw,0.85rem)',
                          fontWeight: 400, color: isSel ? T.ghost : T.mist,
                          margin: 0, textAlign: 'center', lineHeight: 1.2,
                          overflow: 'hidden', width: '100%',
                          display: '-webkit-box', WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}>{ev[0].name}</p>
                        {/* Time */}
                        <p style={{ fontFamily: T.mono, fontSize: 'clamp(0.34rem,1vw,0.44rem)', color: T.smoke, margin: 0 }}>{ev[0].time}</p>
                        {/* Multi-event dot indicator */}
                        {ev.length > 1 && (
                          <div style={{ display: 'flex', gap: 3 }}>
                            {ev.map((_, j) => (
                              <div key={j} style={{ width: 5, height: 5, borderRadius: '50%', background: j === 0 ? T.tung : T.bordeaux }}/>
                            ))}
                          </div>
                        )}
                      </>
                    ) : day ? (
                      <div style={{
                        width: '100%', height: '100%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: T.mono, fontSize: '0.56rem', color: T.shadow,
                      }}>{day}</div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* ── Selected event detail ── */}
      <div style={{
        borderTop: `2px solid ${selEv ? venueColor(selEv.venue) : T.curtain}`,
        minHeight: 260, display: 'flex', transition: 'border-color 200ms',
      }}>
        {selEv ? (
          <>
            <div style={{ width: '38%', flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
              <img src={selEv.image} alt={selEv.name} style={{
                width: '100%', height: '100%', objectFit: 'cover', display: 'block', position: 'absolute', inset: 0,
              }}/>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(100deg, transparent 55%, rgba(26,24,20,1) 100%)' }}/>
            </div>
            <div style={{
              flex: 1, background: T.stage, padding: 'clamp(24px,4vw,48px) clamp(24px,5vw,64px)',
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
            }}>
              {/* Multi-event tabs */}
              {selEvList.length > 1 && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
                  {selEvList.map((e, j) => (
                    <button key={j} onClick={() => setEvIdx(j)} style={{
                      background: evIdx === j ? venueColor(e.venue) : 'transparent',
                      border: `1px solid ${evIdx === j ? venueColor(e.venue) : T.shadow}`,
                      color: evIdx === j ? T.void : T.smoke,
                      fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.12em',
                      textTransform: 'uppercase', padding: '4px 12px', cursor: 'pointer',
                    }}>{e.name}</button>
                  ))}
                </div>
              )}

              {/* Venue badge */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: venueColor(selEv.venue), flexShrink: 0 }}/>
                <span style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: T.smoke }}>{selEv.venue}</span>
                <span style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: T.tung, marginLeft: 4 }}>{selEv.genre}</span>
              </div>

              <h2 style={{ fontFamily: T.serif, fontSize: 'clamp(1.6rem,4vw,2.8rem)', fontWeight: 400, color: T.ghost, margin: '0 0 20px', lineHeight: 1 }}>{selEv.name}</h2>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 36px', marginBottom: 28 }}>
                {[
                  [`${selDay} ${MESES[m]} ${y}`, 'Fecha'],
                  [`${selEv.time} — ${selEv.close}`, 'Horario'],
                  [selEv.age, 'Edad mín.'],
                  [selEv.price, 'Precio'],
                ].map(([v, l]) => (
                  <div key={l}>
                    <p style={{ fontFamily: T.mono, fontSize: '0.34rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 3px' }}>{l}</p>
                    <p style={{ fontFamily: T.mono, fontSize: '0.56rem', color: T.ghost, margin: 0 }}>{v}</p>
                  </div>
                ))}
              </div>

              {selEv.soldOut ? (
                <span style={{ fontFamily: T.mono, fontSize: '0.52rem', letterSpacing: '0.14em', color: T.bordeaux, textTransform: 'uppercase', border: `1px solid ${T.bordeaux}`, padding: '10px 24px', display: 'inline-block' }}>Entradas agotadas</span>
              ) : (
                <BtnCTA>Comprar Entrada · {selEv.price}</BtnCTA>
              )}
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.14em', color: T.shadow }}>Selecciona un evento para ver detalles</p>
          </div>
        )}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 5 — Event Cards + Venue Filter
   Sticky mini-calendar on left (event dots).
   Right: horizontal event cards — each shows ALL the info
   needed to decide: genre, venue, date, time, age, price,
   availability. Venue filter tabs narrow the selection.
   ════════════════════════════════════════════════════════════ */

function EventCardH({ ev, day, m }) {
  const [hov, setHov] = useState(false);
  const venueCol = ev.venue === 'El Club' ? T.bordeaux : ev.venue === 'Sala B' ? '#6A9E9E' : T.tung;
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
      display: 'flex', height: 116,
      background: hov ? T.curtain : T.stage,
      border: `1px solid ${hov ? venueCol : T.shadow}`,
      overflow: 'hidden', transition: 'background 200ms, border-color 200ms',
    }}>
      {/* Photo */}
      <div style={{ width: 116, flexShrink: 0, position: 'relative' }}>
        <img src={ev.image} alt={ev.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}/>
        {/* Date badge */}
        <div style={{
          position: 'absolute', bottom: 10, left: 10,
          background: venueCol, padding: '5px 9px', textAlign: 'center',
        }}>
          <p style={{ fontFamily: T.serif, fontSize: '1.15rem', fontWeight: 400, color: T.void, margin: 0, lineHeight: 1 }}>{day}</p>
          <p style={{ fontFamily: T.mono, fontSize: '0.3rem', fontWeight: 700, letterSpacing: '0.1em', color: T.void, margin: '1px 0 0' }}>{MESES[m].slice(0, 3).toUpperCase()}</p>
        </div>
        {ev.soldOut && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(9,8,7,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.12em', color: T.bordeaux, textTransform: 'uppercase', transform: 'rotate(-15deg)', border: `1px solid ${T.bordeaux}`, padding: '3px 8px' }}>Agotado</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{
        flex: 1, padding: '14px 20px 12px', display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between', minWidth: 0,
      }}>
        {/* Top: name + genre */}
        <div>
          <h3 style={{ fontFamily: T.serif, fontSize: 'clamp(0.9rem,2.5vw,1.15rem)', fontWeight: 400, color: T.ghost, margin: '0 0 5px', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev.name}</h3>
          <p style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: venueCol, margin: 0 }}>{ev.genre}</p>
        </div>

        {/* Middle: venue */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: venueCol, flexShrink: 0 }}/>
          <span style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.08em', color: T.mist }}>{ev.venue}</span>
        </div>

        {/* Bottom: time + age + price + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'nowrap' }}>
          <span style={{ fontFamily: T.mono, fontSize: '0.42rem', color: T.smoke }}>{ev.time}</span>
          <span style={{ width: 3, height: 3, borderRadius: '50%', background: T.shadow, flexShrink: 0 }}/>
          <span style={{ fontFamily: T.mono, fontSize: '0.42rem', color: T.smoke }}>{ev.age}</span>
          <span style={{ width: 3, height: 3, borderRadius: '50%', background: T.shadow, flexShrink: 0 }}/>
          <span style={{ fontFamily: T.mono, fontSize: '0.44rem', fontWeight: 600, color: T.ghost }}>{ev.price}</span>
          <div style={{ marginLeft: 'auto', flexShrink: 0 }}>
            {ev.soldOut
              ? <span style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.1em', color: T.bordeaux, textTransform: 'uppercase' }}>Agotado</span>
              : <BtnCTA variant="outline">Entradas</BtnCTA>}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CalCards() {
  const { y, m, prev, next } = useMonth();
  const [venueFilter, setVenueFilter] = useState('Todos');
  const [hovDay, setHovDay] = useState(null);
  const cells = buildCells(y, m);

  const allCards = Object.entries(EVENTS)
    .flatMap(([d, evs]) => evs.map(ev => ({ ...ev, day: Number(d) })))
    .sort((a, b) => a.day - b.day);

  const venues = ['Todos', ...new Set(allCards.map(ev => ev.venue))];
  const filtered = venueFilter === 'Todos' ? allCards : allCards.filter(ev => ev.venue === venueFilter);
  const venueCol = v => v === 'El Club' ? T.bordeaux : v === 'Sala B' ? '#6A9E9E' : T.tung;

  return (
    <div style={{ display: 'flex', background: T.void, minHeight: '88vh' }}>

      {/* ── Left: sticky mini-calendar ── */}
      <div style={{
        width: 'clamp(220px,22vw,280px)', flexShrink: 0,
        background: T.velvet, borderRight: `1px solid ${T.curtain}`,
        display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, alignSelf: 'flex-start', maxHeight: '100vh', overflowY: 'auto',
      }}>
        {/* Month nav */}
        <div style={{ padding: '20px 16px 16px', borderBottom: `1px solid ${T.curtain}`, flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <NavBtn onClick={prev} label="‹"/>
            <p style={{ fontFamily: T.serif, fontSize: '1rem', fontWeight: 400, color: T.ghost, margin: 0 }}>{MESES[m]}</p>
            <NavBtn onClick={next} label="›"/>
          </div>
          <p style={{ fontFamily: T.mono, fontSize: '0.34rem', letterSpacing: '0.14em', color: T.smoke, margin: 0, textAlign: 'center' }}>{y}</p>
        </div>

        {/* Mini grid */}
        <div style={{ padding: '12px 12px 8px', flexShrink: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
            {DIAS.map((d, i) => (
              <div key={d} style={{
                textAlign: 'center', fontFamily: T.mono, fontSize: '0.3rem',
                letterSpacing: '0.08em', color: i === 0 || i === 6 ? T.tung : T.smoke,
                padding: '2px 0',
              }}>{d[0]}</div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {cells.map((day, i) => {
              const ev = day ? EVENTS[day] : null;
              const isHov = hovDay === day;
              return (
                <div key={i} style={{
                  aspectRatio: '1/1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexDirection: 'column', gap: 2, cursor: ev ? 'pointer' : 'default',
                  background: isHov && ev ? T.curtain : 'transparent',
                  transition: 'background 120ms',
                  position: 'relative',
                }}
                  onMouseEnter={() => ev && setHovDay(day)}
                  onMouseLeave={() => setHovDay(null)}>
                  <span style={{
                    fontFamily: T.mono, fontSize: '0.44rem',
                    color: ev ? T.ghost : day ? T.shadow : 'transparent',
                    fontWeight: ev ? 600 : 400,
                  }}>{day || '·'}</span>
                  {ev && (
                    <div style={{ display: 'flex', gap: 2 }}>
                      {ev.map((e, j) => (
                        <div key={j} style={{ width: 4, height: 4, borderRadius: '50%', background: venueCol(e.venue) }}/>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Venue legend */}
        <div style={{ padding: '12px 16px', borderTop: `1px solid ${T.curtain}` }}>
          <p style={{ fontFamily: T.mono, fontSize: '0.32rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: T.smoke, margin: '0 0 10px' }}>Espacios</p>
          {['Sala Principal', 'Sala B', 'El Club'].map(v => (
            <div key={v} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: venueCol(v), flexShrink: 0 }}/>
              <span style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.08em', color: T.mist }}>{v}</span>
            </div>
          ))}
        </div>

        {/* Events count */}
        <div style={{ padding: '12px 16px', borderTop: `1px solid ${T.curtain}`, marginTop: 'auto' }}>
          <p style={{ fontFamily: T.mono, fontSize: '0.36rem', letterSpacing: '0.1em', color: T.smoke, margin: 0 }}>
            {allCards.filter(e => !e.soldOut).length} eventos disponibles
          </p>
          <p style={{ fontFamily: T.mono, fontSize: '0.34rem', color: T.shadow, margin: '4px 0 0' }}>
            {allCards.filter(e => e.soldOut).length} agotado
          </p>
        </div>
      </div>

      {/* ── Right: event card list ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Filter bar */}
        <div style={{
          padding: '20px clamp(16px,3vw,40px)',
          borderBottom: `1px solid ${T.curtain}`,
          display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
          flexShrink: 0,
        }}>
          <span style={{ fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: T.smoke, marginRight: 8 }}>Filtrar por sala</span>
          {venues.map(v => {
            const active = venueFilter === v;
            const col = v === 'Todos' ? T.tung : venueCol(v);
            return (
              <button key={v} onClick={() => setVenueFilter(v)} style={{
                fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.1em',
                textTransform: 'uppercase', cursor: 'pointer',
                padding: '6px 14px',
                background: active ? col : 'transparent',
                border: `1px solid ${active ? col : T.shadow}`,
                color: active ? T.void : T.smoke,
                transition: 'all 150ms',
              }}>{v}</button>
            );
          })}
          <span style={{ fontFamily: T.mono, fontSize: '0.36rem', color: T.shadow, marginLeft: 'auto' }}>
            {filtered.length} evento{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Cards */}
        <div style={{ padding: 'clamp(16px,3vw,40px)', display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
          {filtered.map((ev, i) => (
            <EventCardH key={i} ev={ev} day={ev.day} m={m}/>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: '48px 0', textAlign: 'center' }}>
              <p style={{ fontFamily: T.mono, fontSize: '0.44rem', letterSpacing: '0.14em', color: T.shadow }}>No hay eventos para este filtro</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 6 — Inter Split
   Clean two-column: calendar 55 % left / event 45 % right.
   Only Inter. Dramatic weight contrast (200 → 800).
   Special: huge ghost day-number behind the photo; calendar
   grid stripped to pure numbers + single dot per event.
   ════════════════════════════════════════════════════════════ */
const II = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

export function CalInterSplit() {
  const { y, m, prev, next } = useMonth();
  const [sel, setSel]   = useState(21);
  const [evIdx, setEvIdx] = useState(0);
  const cells = buildCells(y, m);
  const evList = sel ? EVENTS[sel] : null;
  const ev     = evList ? evList[evIdx] : null;

  const pick = (day) => {
    if (!EVENTS[day]) return;
    if (sel === day) { setSel(null); setEvIdx(0); }
    else             { setSel(day);  setEvIdx(0); }
  };

  const eventRows = Object.entries(EVENTS)
    .map(([d, evs]) => ({ day: Number(d), ev: evs[0] }))
    .sort((a, b) => a.day - b.day);

  /* Shared nav button with inline-hover */
  function NavI({ onClick, ch }) {
    const [h, setH] = useState(false);
    return (
      <button onClick={onClick}
        onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
        style={{
          background: 'none',
          border: `1px solid ${h ? '#C9A96E' : 'rgba(255,255,255,0.1)'}`,
          color: h ? '#C9A96E' : 'rgba(242,240,235,0.35)',
          fontFamily: II, fontSize: '1rem',
          width: 34, height: 34, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'border-color 120ms, color 120ms',
        }}>
        {ch}
      </button>
    );
  }

  return (
    <div style={{ display: 'flex', minHeight: '88vh', background: '#090909', fontFamily: II }}>

      {/* ── LEFT: Calendar 55 % ── */}
      <div style={{
        width: '55%', flexShrink: 0,
        display: 'flex', flexDirection: 'column',
        padding: 'clamp(28px,4vw,52px)',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        overflowY: 'auto',
      }}>

        {/* Month + nav */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
          <div style={{ lineHeight: 1 }}>
            <span style={{ fontSize: 'clamp(1.2rem,2.6vw,1.75rem)', fontWeight: 700, color: '#F2F0EB', letterSpacing: '-0.02em' }}>
              {MESES[m]}
            </span>
            <span style={{ fontSize: 'clamp(1.2rem,2.6vw,1.75rem)', fontWeight: 200, color: 'rgba(242,240,235,0.22)', marginLeft: 10, letterSpacing: '-0.02em' }}>
              {y}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <NavI onClick={prev} ch="←" />
            <NavI onClick={next} ch="→" />
          </div>
        </div>

        {/* Day-of-week labels */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 6 }}>
          {DIAS.map((d, i) => (
            <div key={d} style={{
              textAlign: 'center',
              fontSize: '0.5rem', fontWeight: 500, letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: (i === 0 || i === 6) ? 'rgba(201,169,110,0.4)' : 'rgba(242,240,235,0.15)',
              paddingBottom: 12,
            }}>{d[0]}</div>
          ))}
        </div>

        {/* Calendar cells */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
          {cells.map((day, i) => {
            if (!day) return <div key={i} style={{ aspectRatio: '1/1' }} />;
            const hasEv  = !!EVENTS[day];
            const isSel  = sel === day;
            const dow    = new Date(y, m, day).getDay();
            const isWknd = dow === 0 || dow === 6;

            return (
              <button key={i} onClick={() => pick(day)} style={{
                aspectRatio: '1/1', position: 'relative',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 3,
                background: 'none', border: 'none',
                cursor: hasEv ? 'pointer' : 'default',
                borderRadius: '50%',
              }}>
                {/* Selection fill */}
                {isSel && <div style={{
                  position: 'absolute', inset: '10%',
                  borderRadius: '50%', background: '#C9A96E',
                }}/>}
                <span style={{
                  position: 'relative',
                  fontSize: 'clamp(0.65rem,1.5vw,0.88rem)',
                  fontWeight: isSel ? 700 : hasEv ? 500 : 300,
                  fontVariantNumeric: 'tabular-nums',
                  color: isSel ? '#090909' : hasEv ? '#F2F0EB'
                               : isWknd ? 'rgba(201,169,110,0.3)' : 'rgba(242,240,235,0.2)',
                  transition: 'color 120ms',
                }}>{day}</span>
                {hasEv && !isSel && (
                  <div style={{
                    position: 'relative', width: 3, height: 3,
                    borderRadius: '50%', background: '#C9A96E', opacity: 0.65,
                  }}/>
                )}
              </button>
            );
          })}
        </div>

        {/* Event list */}
        <div style={{ marginTop: 40, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 20 }}>
          <div style={{
            fontSize: '0.46rem', fontWeight: 600, letterSpacing: '0.22em',
            textTransform: 'uppercase', color: 'rgba(242,240,235,0.18)',
            marginBottom: 12,
          }}>
            {MESES[m]} · {eventRows.length} eventos
          </div>
          {eventRows.map(({ day, ev: e }) => {
            const active = sel === day;
            return (
              <button key={day} onClick={() => { setSel(day); setEvIdx(0); }} style={{
                width: '100%', display: 'flex', alignItems: 'baseline', gap: 10,
                background: 'none', border: 'none', cursor: 'pointer', padding: '7px 0',
                borderBottom: '1px solid rgba(255,255,255,0.035)', textAlign: 'left',
                fontFamily: II,
              }}>
                <span style={{
                  fontSize: '0.58rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums',
                  color: active ? '#C9A96E' : 'rgba(242,240,235,0.22)',
                  width: 22, flexShrink: 0, textAlign: 'right',
                }}>{day}</span>
                <span style={{
                  fontSize: '0.68rem', fontWeight: active ? 500 : 300,
                  color: active ? '#F2F0EB' : 'rgba(242,240,235,0.42)',
                  flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>{e.name}</span>
                <span style={{
                  fontSize: '0.5rem', fontWeight: 400,
                  color: 'rgba(242,240,235,0.15)', whiteSpace: 'nowrap',
                }}>{e.venue.replace('Sala ', '')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── RIGHT: Event detail 45 % ── */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {ev ? (
          <>
            {/* Photo — top 55 % */}
            <div style={{ flex: '0 0 55%', position: 'relative', overflow: 'hidden' }}>
              <img src={ev.image} alt={ev.name} style={{
                width: '100%', height: '100%', objectFit: 'cover', display: 'block',
              }}/>
              {/* Gradient */}
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, #090909 0%, rgba(9,9,9,0.2) 50%, transparent 100%)',
              }}/>
              {/* Ghost day number — the "special" */}
              <div style={{
                position: 'absolute', top: -4, right: -6,
                fontSize: 'clamp(100px,18vw,168px)',
                fontWeight: 900, fontFamily: II, letterSpacing: '-0.06em',
                color: 'rgba(255,255,255,0.055)',
                lineHeight: 1, userSelect: 'none', pointerEvents: 'none',
              }}>{sel}</div>
              {/* Multi-event tabs */}
              {evList.length > 1 && (
                <div style={{ position: 'absolute', bottom: 14, left: 24, display: 'flex', gap: 6 }}>
                  {evList.map((e2, j) => (
                    <button key={j} onClick={() => setEvIdx(j)} style={{
                      fontFamily: II, fontSize: '0.46rem', fontWeight: 600,
                      letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer',
                      padding: '4px 12px',
                      background: evIdx === j ? '#C9A96E' : 'rgba(9,9,9,0.75)',
                      border: `1px solid ${evIdx === j ? '#C9A96E' : 'rgba(255,255,255,0.18)'}`,
                      color: evIdx === j ? '#090909' : 'rgba(242,240,235,0.6)',
                    }}>{e2.name}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Info — bottom 45 % */}
            <div style={{
              flex: '0 0 45%',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
              padding: 'clamp(18px,3vw,32px) clamp(20px,3.5vw,40px)',
              background: '#090909',
            }}>
              <div>
                <div style={{
                  fontSize: '0.44rem', fontWeight: 600, letterSpacing: '0.22em',
                  textTransform: 'uppercase', color: '#C9A96E', marginBottom: 8,
                }}>{ev.genre}</div>
                <div style={{
                  fontSize: 'clamp(1.55rem,3.2vw,2.3rem)', fontWeight: 800,
                  letterSpacing: '-0.025em', lineHeight: 0.95,
                  color: '#F2F0EB', marginBottom: 18,
                }}>{ev.name}</div>
                <div style={{ display: 'flex', gap: 'clamp(14px,2.5vw,28px)', flexWrap: 'wrap' }}>
                  {[['Sala', ev.venue], ['Hora', `${ev.time} — ${ev.close}`], ['Edad', ev.age], ['Entrada', ev.price]].map(([l, v]) => (
                    <div key={l}>
                      <div style={{
                        fontSize: '0.4rem', fontWeight: 500, letterSpacing: '0.16em',
                        textTransform: 'uppercase', color: 'rgba(242,240,235,0.25)', marginBottom: 3,
                      }}>{l}</div>
                      <div style={{
                        fontSize: '0.62rem', fontWeight: l === 'Entrada' ? 700 : 400,
                        color: '#F2F0EB',
                      }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {ev.soldOut
                ? <span style={{
                    fontFamily: II, fontSize: '0.48rem', fontWeight: 600,
                    letterSpacing: '0.18em', textTransform: 'uppercase',
                    color: '#8B3A3A', border: '1px solid rgba(139,58,58,0.45)',
                    padding: '9px 20px', alignSelf: 'flex-start',
                  }}>Entradas agotadas</span>
                : <button style={{
                    fontFamily: II, fontSize: '0.52rem', fontWeight: 700,
                    letterSpacing: '0.16em', textTransform: 'uppercase',
                    background: '#C9A96E', border: 'none', color: '#090909',
                    padding: '12px 28px', cursor: 'pointer', alignSelf: 'flex-start',
                    transition: 'opacity 120ms',
                  }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                  >Comprar Entrada</button>
              }
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.54rem', fontWeight: 300, color: 'rgba(242,240,235,0.15)', letterSpacing: '0.1em' }}>
              Selecciona un evento
            </span>
          </div>
        )}
      </div>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 6 — Agenda Editorial  (Inter only, simplified)
   Clean schedule list. No photos, no week groups.
   Each row: date · venue dot · name · time · age · price · CTA
   ════════════════════════════════════════════════════════════ */

const AI = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";

const aVenueCol = v =>
  v === 'El Club' ? '#9B4A4A' : v === 'Sala B' ? '#4A8A8A' : '#C9A96E';

function AgendaRow({ ev, y, m }) {
  const [hov, setHov] = useState(false);
  const vc = aVenueCol(ev.venue);
  const dow = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][new Date(y, m, ev.day).getDay()];

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center',
        gap: 'clamp(12px,2.5vw,32px)',
        padding: '0 clamp(20px,5vw,64px)',
        minHeight: 64,
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        background: hov ? 'rgba(255,255,255,0.02)' : 'transparent',
        transition: 'background 120ms',
        position: 'relative',
        fontFamily: AI,
      }}>

      {/* Hover accent bar */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0,
        width: hov ? 2 : 0, background: vc, transition: 'width 150ms',
      }}/>

      {/* Date */}
      <div style={{ width: 44, flexShrink: 0, textAlign: 'right' }}>
        <div style={{
          fontSize: 'clamp(1.1rem,2.2vw,1.4rem)', fontWeight: 700,
          letterSpacing: '-0.02em', lineHeight: 1,
          color: hov ? '#F2F0EB' : 'rgba(242,240,235,0.65)',
          fontVariantNumeric: 'tabular-nums',
          textDecoration: ev.soldOut ? 'line-through' : 'none',
          textDecorationColor: 'rgba(242,240,235,0.15)',
        }}>{ev.day}</div>
        <div style={{
          fontSize: '0.58rem', fontWeight: 300,
          color: 'rgba(242,240,235,0.25)', letterSpacing: '0.03em', marginTop: 1,
        }}>{dow}</div>
      </div>

      {/* Venue dot + short name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, width: 'clamp(80px,14vw,130px)', flexShrink: 0 }}>
        <div style={{ width: 5, height: 5, borderRadius: '50%', background: vc, flexShrink: 0 }}/>
        <span style={{
          fontSize: '0.65rem', fontWeight: 400,
          color: 'rgba(242,240,235,0.3)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{ev.venue.replace('Sala ', '')}</span>
      </div>

      {/* Event name */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{
          fontSize: 'clamp(0.85rem,1.8vw,1.05rem)', fontWeight: 500,
          letterSpacing: '-0.01em',
          color: ev.soldOut ? 'rgba(242,240,235,0.2)' : (hov ? '#F2F0EB' : 'rgba(242,240,235,0.75)'),
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block',
          textDecoration: ev.soldOut ? 'line-through' : 'none',
          textDecorationColor: 'rgba(242,240,235,0.15)',
        }}>{ev.name}</span>
      </div>

      {/* Time */}
      <span style={{
        fontSize: '0.72rem', fontWeight: 300,
        color: 'rgba(242,240,235,0.35)', flexShrink: 0,
        fontVariantNumeric: 'tabular-nums',
      }}>{ev.time}</span>

      {/* Age */}
      <span style={{
        fontSize: '0.62rem', fontWeight: 400,
        color: 'rgba(242,240,235,0.2)', flexShrink: 0,
      }}>{ev.age}</span>

      {/* Price */}
      <span style={{
        fontSize: '0.78rem', fontWeight: 600,
        letterSpacing: '-0.01em', fontVariantNumeric: 'tabular-nums',
        color: hov ? '#F2F0EB' : 'rgba(242,240,235,0.5)', flexShrink: 0,
      }}>{ev.price}</span>

      {/* CTA */}
      <div style={{ width: 88, flexShrink: 0, textAlign: 'right' }}>
        {ev.soldOut
          ? <span style={{ fontSize: '0.6rem', fontWeight: 500, color: '#8B3A3A' }}>Agotado</span>
          : <button
              onMouseEnter={e => { e.currentTarget.style.background = '#C9A96E'; e.currentTarget.style.color = '#090909'; e.currentTarget.style.borderColor = '#C9A96E'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(242,240,235,0.45)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; }}
              style={{
                fontFamily: AI, fontSize: '0.6rem', fontWeight: 600,
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.12)',
                color: 'rgba(242,240,235,0.45)',
                padding: '6px 12px', cursor: 'pointer',
                transition: 'all 150ms',
              }}>Entradas</button>
        }
      </div>
    </div>
  );
}

export function CalAgenda() {
  const { y, m, prev, next } = useMonth();
  const [filter, setFilter] = useState('Todos');

  const venues = ['Todos', 'Sala Principal', 'Sala B', 'El Club'];

  const allEvents = Object.entries(EVENTS)
    .flatMap(([d, evs]) => evs.map(ev => ({ ...ev, day: Number(d) })))
    .sort((a, b) => a.day - b.day);

  const shown = filter === 'Todos' ? allEvents : allEvents.filter(e => e.venue === filter);

  return (
    <div style={{ background: '#090909', fontFamily: AI }}>

      {/* ── Sticky header ── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 10,
        background: 'rgba(9,9,9,0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        {/* Month nav */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '16px clamp(20px,5vw,64px)',
        }}>
          {[['←', prev], ['→', next]].map(([ch, fn], idx) => idx === 0 ? (
            <button key={ch} onClick={fn} style={{
              background: 'none', border: 'none', fontFamily: AI,
              fontSize: '1rem', color: 'rgba(242,240,235,0.35)',
              cursor: 'pointer', padding: '0 4px',
            }}>{ch}</button>
          ) : null)}
          <span style={{
            fontSize: '1rem', fontWeight: 600, letterSpacing: '-0.01em',
            color: '#F2F0EB',
          }}>{MESES[m]} {y}</span>
          <button onClick={next} style={{
            background: 'none', border: 'none', fontFamily: AI,
            fontSize: '1rem', color: 'rgba(242,240,235,0.35)',
            cursor: 'pointer', padding: '0 4px',
          }}>→</button>
          <span style={{
            marginLeft: 'auto', fontSize: '0.68rem', fontWeight: 300,
            color: 'rgba(242,240,235,0.25)',
          }}>{shown.length} evento{shown.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Filter tabs */}
        <div style={{
          display: 'flex', borderTop: '1px solid rgba(255,255,255,0.04)',
          overflowX: 'auto',
        }}>
          {venues.map(v => {
            const active = filter === v;
            const vc = v === 'Todos' ? '#C9A96E' : aVenueCol(v);
            return (
              <button key={v} onClick={() => setFilter(v)} style={{
                fontFamily: AI, fontSize: '0.7rem', fontWeight: active ? 600 : 300,
                color: active ? vc : 'rgba(242,240,235,0.3)',
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '10px clamp(14px,2vw,24px)',
                borderBottom: `2px solid ${active ? vc : 'transparent'}`,
                transition: 'color 120ms, border-color 120ms',
                whiteSpace: 'nowrap', flexShrink: 0,
              }}>{v}</button>
            );
          })}
        </div>
      </div>

      {/* ── Rows ── */}
      {shown.length > 0
        ? shown.map((ev, i) => <AgendaRow key={i} ev={ev} y={y} m={m} />)
        : (
          <div style={{ padding: '64px 0', textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 300, color: 'rgba(242,240,235,0.18)' }}>
              Sin eventos
            </span>
          </div>
        )
      }

      <div style={{ height: 48 }}/>
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 7 — Vitrina
   Hero: full-bleed featured event with immediate ticket CTA.
   Below: filter tabs + 3-column photo-poster grid.
   Maximum visual impact — feel of a festival programme.
   ════════════════════════════════════════════════════════════ */

function PosterCard({ ev, day, m, isHov, onEnter, onLeave }) {
  const col = ev.venue === 'El Club' ? T.bordeaux : ev.venue === 'Sala B' ? '#5E8A8A' : T.tung;
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        position: 'relative', aspectRatio: '3/4',
        overflow: 'hidden', cursor: 'pointer',
        outline: `1px solid ${isHov ? col : 'transparent'}`,
        boxShadow: isHov ? `0 4px 32px ${col}28` : 'none',
        transition: 'outline-color 200ms, box-shadow 200ms',
      }}>

      <img src={ev.image} alt={ev.name} style={{
        width: '100%', height: '100%', objectFit: 'cover', display: 'block',
        transform: isHov ? 'scale(1.05)' : 'scale(1)',
        transition: 'transform 500ms ease',
      }}/>

      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to top, rgba(9,8,7,0.97) 0%, rgba(9,8,7,0.28) 50%, rgba(9,8,7,0.04) 100%)',
      }}/>

      {/* Date badge */}
      <div style={{
        position: 'absolute', top: 16, left: 16,
        background: col, padding: '8px 12px', textAlign: 'center', minWidth: 48,
      }}>
        <p style={{
          fontFamily: T.serif, fontSize: '1.5rem',
          fontWeight: 400, color: T.void, margin: 0, lineHeight: 1,
        }}>{day}</p>
        <p style={{
          fontFamily: T.mono, fontSize: '0.3rem', fontWeight: 700,
          letterSpacing: '0.12em', color: T.void, margin: '2px 0 0',
          textTransform: 'uppercase',
        }}>{MESES[m].slice(0, 3)}</p>
      </div>

      {/* Status */}
      {ev.soldOut && (
        <div style={{ position: 'absolute', top: 16, right: 16 }}>
          <span style={{
            fontFamily: T.mono, fontSize: '0.3rem', letterSpacing: '0.12em',
            textTransform: 'uppercase', color: T.ghost,
            background: T.bordeaux, padding: '4px 10px', display: 'block',
          }}>Agotado</span>
        </div>
      )}

      {/* Info overlay */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: '20px 18px 22px',
        transform: isHov ? 'translateY(0)' : 'translateY(4px)',
        transition: 'transform 250ms ease',
      }}>
        <p style={{
          fontFamily: T.mono, fontSize: '0.34rem', letterSpacing: '0.16em',
          textTransform: 'uppercase', color: col, margin: '0 0 6px',
        }}>{ev.genre}</p>
        <h3 style={{
          fontFamily: T.serif,
          fontSize: 'clamp(1.1rem, 2.5vw, 1.55rem)',
          fontWeight: 400, color: T.ghost, margin: '0 0 10px', lineHeight: 1.05,
        }}>{ev.name}</h3>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          marginBottom: ev.soldOut ? 0 : 16, flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: col }}/>
            <span style={{
              fontFamily: T.mono, fontSize: '0.32rem',
              letterSpacing: '0.06em', color: T.mist,
            }}>{ev.venue}</span>
          </div>
          <span style={{ width: 2, height: 2, borderRadius: '50%', background: T.shadow, flexShrink: 0 }}/>
          <span style={{ fontFamily: T.mono, fontSize: '0.32rem', color: T.smoke }}>{ev.time}</span>
          <span style={{ width: 2, height: 2, borderRadius: '50%', background: T.shadow, flexShrink: 0 }}/>
          <span style={{
            fontFamily: T.mono, fontSize: '0.34rem',
            fontWeight: 600, color: T.ghost,
          }}>{ev.price}</span>
        </div>
        {!ev.soldOut && <BtnCTA variant="outline">Entradas</BtnCTA>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   SHARED PRIMITIVES for toolbar proposals 07 / 08 / 09
   ══════════════════════════════════════════════════════════════ */

const tI = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
const tVC = v => v === 'El Club' ? '#9B4A4A' : v === 'Sala B' ? '#4A8A8A' : '#C9A96E';
const tVenues = ['Todos', 'Sala Principal', 'Sala B', 'El Club'];
const tVShort = { 'Todos': 'Todos', 'Sala Principal': 'Principal', 'Sala B': 'Sala B', 'El Club': 'El Club' };

/* ── Icons ── */
function IcoGrid({ size = 15, col = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <rect x="0.5" y="0.5" width="5.5" height="5.5" rx="1" fill={col}/>
      <rect x="8"   y="0.5" width="5.5" height="5.5" rx="1" fill={col}/>
      <rect x="0.5" y="8"   width="5.5" height="5.5" rx="1" fill={col}/>
      <rect x="8"   y="8"   width="5.5" height="5.5" rx="1" fill={col}/>
    </svg>
  );
}
function IcoList({ size = 15, col = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <circle cx="2" cy="3"  r="1.2" fill={col}/>
      <circle cx="2" cy="7"  r="1.2" fill={col}/>
      <circle cx="2" cy="11" r="1.2" fill={col}/>
      <line x1="5" y1="3"  x2="13.5" y2="3"  stroke={col} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="5" y1="7"  x2="13.5" y2="7"  stroke={col} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="5" y1="11" x2="13.5" y2="11" stroke={col} strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}

/* ── Compact grid (calendar mode for toolbar proposals) ── */
function TinyGrid({ y, m, filter }) {
  const cells = buildCells(y, m);
  const days = ['D','L','M','X','J','V','S'];
  return (
    <div style={{ padding: 'clamp(20px,4vw,48px)', fontFamily: tI }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 8 }}>
        {days.map((d, i) => (
          <div key={d} style={{
            textAlign: 'center', fontSize: '0.55rem', fontWeight: 500,
            color: i === 0 || i === 6 ? 'rgba(201,169,110,0.45)' : 'rgba(242,240,235,0.18)',
            paddingBottom: 8,
          }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 3 }}>
        {cells.map((day, i) => {
          if (!day) return <div key={i} style={{ aspectRatio: '1/1' }}/>;
          const evs = EVENTS[day];
          const show = evs && (filter === 'Todos' || evs[0].venue === filter);
          const vc = show ? tVC(evs[0].venue) : 'transparent';
          return (
            <div key={i} style={{
              aspectRatio: '1/1', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 3,
            }}>
              <span style={{
                fontSize: 'clamp(0.65rem,1.4vw,0.85rem)',
                fontWeight: show ? 600 : 300,
                fontVariantNumeric: 'tabular-nums',
                color: show ? '#F2F0EB' : 'rgba(242,240,235,0.18)',
              }}>{day}</span>
              {show && <div style={{ width: 4, height: 4, borderRadius: '50%', background: vc }}/>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Compact agenda list (list mode for toolbar proposals) ── */
function TinyList({ y, m, filter }) {
  const shown = Object.entries(EVENTS)
    .flatMap(([d, evs]) => evs.map(e => ({ ...e, day: Number(d) })))
    .filter(e => filter === 'Todos' || e.venue === filter)
    .sort((a, b) => a.day - b.day);
  const dow = d => ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][new Date(y, m, d).getDay()];
  return (
    <div style={{ padding: '0 clamp(20px,4vw,48px) 32px', fontFamily: tI }}>
      {shown.length === 0
        ? <p style={{ fontSize: '0.72rem', fontWeight: 300, color: 'rgba(242,240,235,0.2)', padding: '32px 0' }}>Sin eventos</p>
        : shown.map((ev, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 'clamp(10px,2vw,24px)',
            padding: '13px 0', borderBottom: '1px solid rgba(255,255,255,0.04)',
          }}>
            <div style={{ width: 36, flexShrink: 0, textAlign: 'right' }}>
              <div style={{ fontSize: 'clamp(0.9rem,2vw,1.1rem)', fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#F2F0EB', letterSpacing: '-0.01em', lineHeight: 1 }}>{ev.day}</div>
              <div style={{ fontSize: '0.52rem', fontWeight: 300, color: 'rgba(242,240,235,0.28)', marginTop: 1 }}>{dow(ev.day)}</div>
            </div>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: tVC(ev.venue), flexShrink: 0 }}/>
            <span style={{ flex: 1, fontSize: 'clamp(0.82rem,1.8vw,1rem)', fontWeight: 500, color: '#F2F0EB', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>{ev.name}</span>
            <span style={{ fontSize: '0.68rem', fontWeight: 300, color: 'rgba(242,240,235,0.3)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{ev.time}</span>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'rgba(242,240,235,0.5)', flexShrink: 0, letterSpacing: '-0.01em' }}>{ev.price}</span>
            <button style={{
              fontFamily: tI, fontSize: '0.58rem', fontWeight: 600,
              background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(242,240,235,0.4)', padding: '5px 12px', cursor: 'pointer',
              flexShrink: 0,
            }}>Entradas</button>
          </div>
        ))
      }
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 07 — Toolbar A · Compact Inline
   Single-row bar: nav + filter tabs + icon toggle.
   Underline active filter. Icon-only view toggle.
   ════════════════════════════════════════════════════════════ */
export function CalToolbarA() {
  const { y, m, prev, next } = useMonth();
  const [filter, setFilter] = useState('Todos');
  const [mode, setMode]     = useState('grid');
  const barRef = useRef(null);

  return (
    <div style={{ background: '#090909', fontFamily: tI }}>

      {/* ── Toolbar ── */}
      <div ref={barRef} style={{
        position: 'sticky', top: 0, zIndex: 10,
        display: 'flex', alignItems: 'center',
        gap: 'clamp(8px,2vw,20px)',
        padding: '0 clamp(20px,4vw,48px)',
        height: 52,
        background: 'rgba(9,9,9,0.96)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        overflowX: 'auto',
      }}>
        <CopyMicro getEl={() => barRef.current}/>

        {/* Month nav */}
        <button onClick={prev} style={{ background:'none',border:'none',color:'rgba(242,240,235,0.35)',cursor:'pointer',fontFamily:tI,fontSize:'0.9rem',padding:'0 2px',flexShrink:0 }}>←</button>
        <span style={{ fontSize:'0.8rem',fontWeight:600,letterSpacing:'-0.01em',color:'#F2F0EB',whiteSpace:'nowrap',flexShrink:0 }}>{MESES[m].slice(0,3)} {y}</span>
        <button onClick={next} style={{ background:'none',border:'none',color:'rgba(242,240,235,0.35)',cursor:'pointer',fontFamily:tI,fontSize:'0.9rem',padding:'0 2px',flexShrink:0 }}>→</button>

        {/* Divider */}
        <div style={{ width:1,height:18,background:'rgba(255,255,255,0.08)',flexShrink:0 }}/>

        {/* Filter tabs */}
        {tVenues.map(v => {
          const active = filter === v;
          const vc = v === 'Todos' ? '#C9A96E' : tVC(v);
          return (
            <button key={v} onClick={() => setFilter(v)} style={{
              fontFamily:tI, fontSize:'0.68rem', fontWeight: active ? 600 : 300,
              color: active ? vc : 'rgba(242,240,235,0.35)',
              background:'none', border:'none', cursor:'pointer',
              padding:'0 2px', paddingBottom:2,
              borderBottom:`2px solid ${active ? vc : 'transparent'}`,
              transition:'color 120ms,border-color 120ms',
              whiteSpace:'nowrap', flexShrink:0,
            }}>{tVShort[v]}</button>
          );
        })}

        {/* Spacer */}
        <div style={{ flex:1, minWidth:8 }}/>

        {/* View toggle — inline icons, no dynamic component reference */}
        <div style={{ display:'flex',gap:2,flexShrink:0 }}>
          {['grid','list'].map(id => {
            const active = mode === id;
            const ic = active ? '#C9A96E' : 'rgba(242,240,235,0.3)';
            return (
              <button key={id} onClick={() => setMode(id)} style={{
                display:'flex',alignItems:'center',justifyContent:'center',
                width:32,height:32,
                background: active ? 'rgba(201,169,110,0.12)' : 'none',
                border:`1px solid ${active ? 'rgba(201,169,110,0.35)' : 'rgba(255,255,255,0.08)'}`,
                cursor:'pointer',transition:'all 120ms',
              }}>
                {id === 'grid' ? <IcoGrid size={13} col={ic}/> : <IcoList size={13} col={ic}/>}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Content ── */}
      {mode === 'grid'
        ? <TinyGrid y={y} m={m} filter={filter}/>
        : <TinyList y={y} m={m} filter={filter}/>
      }
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 08 — Toolbar B · Split Header
   Row 1: month + nav + labelled view toggle.
   Row 2: filled pill chips for venue filter.
   ════════════════════════════════════════════════════════════ */
export function CalToolbarB() {
  const { y, m, prev, next } = useMonth();
  const [filter, setFilter] = useState('Todos');
  const [mode, setMode]     = useState('grid');
  const barRef = useRef(null);

  return (
    <div style={{ background: '#090909', fontFamily: tI }}>

      {/* ── Toolbar ── */}
      <div ref={barRef} style={{
        position: 'sticky', top: 0, zIndex: 10,
        background: 'rgba(9,9,9,0.96)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'relative',
      }}>
        <CopyMicro getEl={() => barRef.current}/>

        {/* Row 1: month + view toggle */}
        <div style={{
          display:'flex',alignItems:'center',justifyContent:'space-between',
          padding:'12px clamp(20px,4vw,48px)',
          borderBottom:'1px solid rgba(255,255,255,0.04)',
        }}>
          <div style={{ display:'flex',alignItems:'center',gap:8 }}>
            <button onClick={prev} style={{ background:'none',border:'none',color:'rgba(242,240,235,0.35)',cursor:'pointer',fontFamily:tI,fontSize:'0.9rem' }}>←</button>
            <span style={{ fontSize:'1rem',fontWeight:700,letterSpacing:'-0.02em',color:'#F2F0EB' }}>{MESES[m]} {y}</span>
            <button onClick={next} style={{ background:'none',border:'none',color:'rgba(242,240,235,0.35)',cursor:'pointer',fontFamily:tI,fontSize:'0.9rem' }}>→</button>
          </div>

          {/* Labelled view toggle — inline icons */}
          <div style={{ display:'flex',background:'rgba(255,255,255,0.04)',borderRadius:2,padding:2,gap:1 }}>
            {[['grid','Calendario'],['list','Lista']].map(([id,lbl]) => {
              const active = mode === id;
              const ic = active ? '#090909' : 'rgba(242,240,235,0.4)';
              return (
                <button key={id} onClick={() => setMode(id)} style={{
                  display:'flex',alignItems:'center',gap:6,
                  fontFamily:tI,fontSize:'0.62rem',fontWeight: active ? 600 : 400,
                  color: active ? '#090909' : 'rgba(242,240,235,0.4)',
                  background: active ? '#C9A96E' : 'transparent',
                  border:'none',cursor:'pointer',
                  padding:'6px 12px',transition:'all 150ms',
                }}>
                  {id === 'grid' ? <IcoGrid size={11} col={ic}/> : <IcoList size={11} col={ic}/>}
                  {lbl}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2: pill filter chips */}
        <div style={{
          display:'flex',gap:6,
          padding:'10px clamp(20px,4vw,48px)',
          overflowX:'auto',
        }}>
          {tVenues.map(v => {
            const active = filter === v;
            const vc = v === 'Todos' ? '#C9A96E' : tVC(v);
            return (
              <button key={v} onClick={() => setFilter(v)} style={{
                fontFamily:tI,fontSize:'0.65rem',fontWeight: active ? 600 : 400,
                color: active ? (v === 'Todos' ? '#090909' : '#F2F0EB') : 'rgba(242,240,235,0.35)',
                background: active ? (v === 'Todos' ? '#C9A96E' : `${vc}22`) : 'rgba(255,255,255,0.04)',
                border:`1px solid ${active ? vc : 'transparent'}`,
                padding:'5px 14px',cursor:'pointer',
                display:'flex',alignItems:'center',gap:6,
                transition:'all 150ms',flexShrink:0,
              }}>
                {active && <div style={{ width:5,height:5,borderRadius:'50%',background: v === 'Todos' ? '#090909' : vc }}/>}
                {tVShort[v]}
              </button>
            );
          })}
          <span style={{ marginLeft:'auto',fontSize:'0.62rem',fontWeight:300,color:'rgba(242,240,235,0.2)',alignSelf:'center',whiteSpace:'nowrap' }}>
            {Object.values(EVENTS).flatMap(e=>e).filter(e => filter==='Todos'||e.venue===filter).length} eventos
          </span>
        </div>
      </div>

      {/* ── Content ── */}
      {mode === 'grid'
        ? <TinyGrid y={y} m={m} filter={filter}/>
        : <TinyList y={y} m={m} filter={filter}/>
      }
    </div>
  );
}


/* ════════════════════════════════════════════════════════════
   PROPOSAL 09 — Toolbar C · Grouped / Segmented
   Single full-width bar with 3 sections separated by dividers:
   [view toggle] | [filter tabs] | [month nav]
   ════════════════════════════════════════════════════════════ */
export function CalToolbarC() {
  const { y, m, prev, next } = useMonth();
  const [filter, setFilter] = useState('Todos');
  const [mode, setMode]     = useState('grid');
  const barRef = useRef(null);

  return (
    <div style={{ background: '#090909', fontFamily: tI }}>

      {/* ── Toolbar ── */}
      <div ref={barRef} style={{
        position:'sticky',top:0,zIndex:10,
        background:'rgba(9,9,9,0.96)',
        backdropFilter:'blur(12px)',
        borderBottom:'1px solid rgba(255,255,255,0.06)',
        display:'flex',alignItems:'stretch',
        overflowX:'auto',
        position:'relative',
      }}>
        <CopyMicro getEl={() => barRef.current}/>

        {/* Section A: View toggle — inline icons */}
        <div style={{ display:'flex',alignItems:'center',flexShrink:0 }}>
          {['grid','list'].map(id => {
            const active = mode === id;
            const ic = active ? '#C9A96E' : 'rgba(242,240,235,0.28)';
            return (
              <button key={id} onClick={() => setMode(id)} style={{
                display:'flex',alignItems:'center',justifyContent:'center',
                width:52,height:52,
                background: active ? 'rgba(201,169,110,0.08)' : 'transparent',
                border:'none',cursor:'pointer',
                borderBottom:`2px solid ${active ? '#C9A96E' : 'transparent'}`,
                transition:'all 150ms',
              }}>
                {id === 'grid' ? <IcoGrid size={15} col={ic}/> : <IcoList size={15} col={ic}/>}
              </button>
            );
          })}
        </div>

        <div style={{ width:1,alignSelf:'stretch',background:'rgba(255,255,255,0.07)',flexShrink:0 }}/>

        {/* Section B: Venue filters */}
        <div style={{ display:'flex',alignItems:'center',flex:1,overflowX:'auto' }}>
          {tVenues.map(v => {
            const active = filter === v;
            const vc = v === 'Todos' ? '#C9A96E' : tVC(v);
            return (
              <button key={v} onClick={() => setFilter(v)} style={{
                fontFamily:tI,fontSize:'0.68rem',fontWeight: active ? 600 : 300,
                color: active ? vc : 'rgba(242,240,235,0.3)',
                background:'none',border:'none',cursor:'pointer',
                padding:'0 clamp(12px,2vw,22px)',height:'100%',
                borderBottom:`2px solid ${active ? vc : 'transparent'}`,
                transition:'color 120ms,border-color 120ms',
                whiteSpace:'nowrap',
              }}>
                {v === 'Todos'
                  ? <span style={{ display:'flex',alignItems:'center',gap:6 }}>
                      <div style={{ width:5,height:5,borderRadius:'50%',background: active ? vc : 'rgba(242,240,235,0.2)' }}/>
                      Todos
                    </span>
                  : <span style={{ display:'flex',alignItems:'center',gap:6 }}>
                      <div style={{ width:5,height:5,borderRadius:'50%',background: active ? vc : 'rgba(242,240,235,0.1)' }}/>
                      {tVShort[v]}
                    </span>
                }
              </button>
            );
          })}
        </div>

        <div style={{ width:1,alignSelf:'stretch',background:'rgba(255,255,255,0.07)',flexShrink:0 }}/>

        {/* Section C: Month nav */}
        <div style={{ display:'flex',alignItems:'center',gap:4,padding:'0 clamp(12px,2vw,24px)',flexShrink:0 }}>
          <button onClick={prev} style={{ background:'none',border:'none',color:'rgba(242,240,235,0.35)',cursor:'pointer',fontFamily:tI,fontSize:'0.85rem',width:28,height:28,display:'flex',alignItems:'center',justifyContent:'center' }}>←</button>
          <span style={{ fontSize:'0.72rem',fontWeight:600,letterSpacing:'-0.01em',color:'#F2F0EB',whiteSpace:'nowrap',minWidth:88,textAlign:'center' }}>{MESES[m].slice(0,3)} {y}</span>
          <button onClick={next} style={{ background:'none',border:'none',color:'rgba(242,240,235,0.35)',cursor:'pointer',fontFamily:tI,fontSize:'0.85rem',width:28,height:28,display:'flex',alignItems:'center',justifyContent:'center' }}>→</button>
        </div>
      </div>

      {/* ── Content ── */}
      {mode === 'grid'
        ? <TinyGrid y={y} m={m} filter={filter}/>
        : <TinyList y={y} m={m} filter={filter}/>
      }
    </div>
  );
}


export function CalVitrina() {
  const { y, m, prev, next } = useMonth();
  const [venueFilter, setVenueFilter] = useState('Todos');
  const [hovCard, setHovCard] = useState(null);

  const venueCol = v => v === 'El Club' ? T.bordeaux : v === 'Sala B' ? '#5E8A8A' : T.tung;
  const venues = ['Todos', 'Sala Principal', 'Sala B', 'El Club'];

  const allEvents = Object.entries(EVENTS)
    .flatMap(([d, evs]) => evs.map(ev => ({ ...ev, day: Number(d) })))
    .sort((a, b) => a.day - b.day);

  const featured = allEvents[0];
  const filtered = venueFilter === 'Todos' ? allEvents : allEvents.filter(ev => ev.venue === venueFilter);
  const featCol = featured ? venueCol(featured.venue) : T.tung;

  return (
    <div style={{ background: T.void }}>

      {/* ── Hero: featured event ── */}
      {featured && (
        <div style={{
          position: 'relative',
          height: 'clamp(420px, 58vh, 680px)',
          overflow: 'hidden',
        }}>
          <img src={featured.image} alt={featured.name} style={{
            width: '100%', height: '100%', objectFit: 'cover', display: 'block',
          }}/>

          {/* Gradients */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to right, rgba(9,8,7,0.93) 0%, rgba(9,8,7,0.45) 55%, rgba(9,8,7,0.1) 100%)',
          }}/>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(9,8,7,0.6) 0%, transparent 60%)',
          }}/>

          {/* Top nav */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '24px clamp(24px,5vw,64px)',
          }}>
            <span style={{
              fontFamily: T.mono, fontSize: '0.38rem', letterSpacing: '0.22em',
              textTransform: 'uppercase', color: T.tung,
            }}>✦ Próximo Evento</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <NavBtn onClick={prev} label="←"/>
              <span style={{
                fontFamily: T.serif, fontSize: '0.95rem',
                color: T.ghost, letterSpacing: '0.03em',
              }}>{MESES[m]} {y}</span>
              <NavBtn onClick={next} label="→"/>
            </div>
          </div>

          {/* Content */}
          <div style={{
            position: 'absolute', left: 0, bottom: 0,
            padding: '0 clamp(24px,5vw,64px) clamp(36px,6vh,64px)',
            maxWidth: 'clamp(320px, 50%, 580px)',
          }}>
            <p style={{
              fontFamily: T.mono, fontSize: '0.4rem', letterSpacing: '0.22em',
              textTransform: 'uppercase', color: featCol, margin: '0 0 12px',
            }}>{featured.genre}</p>
            <h1 style={{
              fontFamily: T.serif,
              fontSize: 'clamp(2.6rem, 7vw, 5.2rem)',
              fontWeight: 400, color: T.ghost,
              margin: '0 0 18px', lineHeight: 0.9, letterSpacing: '0.01em',
            }}>{featured.name}</h1>
            <div style={{
              display: 'flex', gap: 20, alignItems: 'center',
              marginBottom: 30, flexWrap: 'wrap',
            }}>
              <span style={{ fontFamily: T.mono, fontSize: '0.4rem', color: T.mist }}>
                {featured.day} {MESES[m]}
              </span>
              <span style={{ width: 3, height: 3, borderRadius: '50%', background: T.shadow, flexShrink: 0 }}/>
              <span style={{ fontFamily: T.mono, fontSize: '0.4rem', color: T.mist }}>{featured.time}</span>
              <span style={{ width: 3, height: 3, borderRadius: '50%', background: T.shadow, flexShrink: 0 }}/>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: featCol }}/>
                <span style={{ fontFamily: T.mono, fontSize: '0.4rem', color: T.mist }}>{featured.venue}</span>
              </div>
              <span style={{
                fontFamily: T.mono, fontSize: '0.44rem',
                fontWeight: 600, color: T.ghost,
              }}>{featured.price}</span>
              <span style={{ fontFamily: T.mono, fontSize: '0.38rem', color: T.smoke }}>{featured.age}</span>
            </div>
            <BtnCTA>Comprar Entrada</BtnCTA>
          </div>
        </div>
      )}

      {/* ── Poster grid ── */}
      <div style={{ padding: '40px clamp(16px,4vw,56px) 72px' }}>

        {/* Section header + venue filter */}
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 28, flexWrap: 'wrap', gap: 16,
        }}>
          <h2 style={{
            fontFamily: T.serif, fontSize: 'clamp(1.3rem,3vw,1.9rem)',
            fontWeight: 400, color: T.ghost, margin: 0, letterSpacing: '0.02em',
          }}>Programación</h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {venues.map(v => {
              const active = venueFilter === v;
              const col = v === 'Todos' ? T.tung : venueCol(v);
              return (
                <button key={v} onClick={() => setVenueFilter(v)} style={{
                  fontFamily: T.mono, fontSize: '0.34rem',
                  letterSpacing: '0.1em', textTransform: 'uppercase',
                  padding: '5px 14px', cursor: 'pointer',
                  background: active ? col : 'transparent',
                  border: `1px solid ${active ? col : T.shadow}`,
                  color: active ? T.void : T.smoke,
                  transition: 'all 150ms',
                }}>{v}</button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 16,
        }}>
          {filtered.map((ev, i) => (
            <PosterCard
              key={i} ev={ev} day={ev.day} m={m}
              isHov={hovCard === i}
              onEnter={() => setHovCard(i)}
              onLeave={() => setHovCard(null)}
            />
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ padding: '64px 0', textAlign: 'center' }}>
            <p style={{
              fontFamily: T.mono, fontSize: '0.44rem',
              letterSpacing: '0.14em', color: T.shadow,
            }}>Sin eventos para esta selección</p>
          </div>
        )}
      </div>
    </div>
  );
}
