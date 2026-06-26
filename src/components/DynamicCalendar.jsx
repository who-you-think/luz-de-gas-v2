import React, { useState } from 'react';

// Mock events. In production, this data would be passed in as props or fetched from an API.
const MOCK_EVENTS = {
  // Key format: YYYY-M-D (Month is 0-indexed, so 4 is May)
  '2026-4-21': { title: 'Mimus', id: 'mimus' },
  '2026-4-22': { title: 'Olimpo', id: 'olimpo' },
  '2026-4-23': { title: 'Tardet', id: 'tardet' },
};

export default function DynamicCalendar() {
  // Default to May 2026 to match the original static design
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 1));
  const [activeDate, setActiveDate] = useState('2026-4-21');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];
  const dows = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

  // Calculate days in the current month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Calculate which day of the week the month starts on (0 = Sunday, 1 = Monday)
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  
  // Adjust so Monday is 0, Sunday is 6
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  // Dynamically lock the "back" button to the current real-world month
  // (Using May 2026 as the mocked "current" month for this demo)
  const minDate = new Date(2026, 4, 1);
  const isMinMonth = year === minDate.getFullYear() && month === minDate.getMonth();

  const handlePrevMonth = () => {
    if (!isMinMonth) {
      setCurrentDate(new Date(year, month - 1, 1));
    }
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Build the cells array: empty padding slots + actual days
  const cells = [];
  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }

  return (
    <div className="ev-cal">
      <div className="ev-cal__head">
        <div className="ev-cal__nav-group">
          <button 
            className="ev-cal__nav" 
            aria-label="Mes anterior" 
            onClick={handlePrevMonth}
            disabled={isMinMonth}
          >
            <svg width="9" height="14" viewBox="0 0 9 14" fill="none">
              <path d="M8 1L2 7l6 6" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </button>
          <span className="ev-cal__title">
            <b>{monthNames[month]}</b><span className="ev-cal__year"> {year}</span>
          </span>
          <button className="ev-cal__nav" aria-label="Mes siguiente" onClick={handleNextMonth}>
            <svg width="9" height="14" viewBox="0 0 9 14" fill="none">
              <path d="M1 1l6 6-6 6" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div className="ev-cal__dows">
        {dows.map((d, i) => (
          <span 
            key={d} 
            className={`ev-cal__dow ${i === 5 || i === 6 ? 'ev-cal__dow--accent' : ''}`}
          >
            {d}
          </span>
        ))}
      </div>
      
      <div className="ev-cal__grid">
        {cells.map((d, i) => {
          if (d === null) return <span key={`empty-${i}`} className="ev-cal__cell ev-cal__cell--empty"></span>;
          
          const dateKey = `${year}-${month}-${d}`;
          const isEvent = !!MOCK_EVENTS[dateKey];
          const isActive = dateKey === activeDate;

          return (
            <span 
              key={`day-${d}`} 
              className={`ev-cal__cell ${isEvent ? 'is-bold' : ''} ${isActive ? 'is-active' : ''}`}
              onClick={() => isEvent && setActiveDate(dateKey)}
            >
              <span className="ev-cal__num">{d}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
