// components/CalendarPopup.js
import React, { useEffect, useState, useRef } from "react";
import "./CalendarPopup.css";

// Helper: format YYYY-MM-DD
const fmt = (y, m, d) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

// Hook: load and save to localStorage
const useLocalStorage = (key, initial) => {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);
  return [state, setState];
};

export default function CalendarPopup({ onClose }) {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const [events, setEvents] = useLocalStorage("calendar_events", {});
  const [darkMode, setDarkMode] = useLocalStorage("calendar_dark", false);
  const [view, setView] = useState("grid"); // grid | agenda
  const [modalState, setModalState] = useState({ open: false, date: null, event: null });
  const popupRef = useRef(null);
  const isMobile = window.innerWidth <= 640;

  // holidays sample (customize)
  const holidays = {
    "2025-11-05": { name: "Guru Nanak's Birthday", color: "red" },
    "2025-11-24": { name: "Guru Teg Bahadur's Martyrdom Day", color: "green" },
  };

  // click outside closes
  useEffect(() => {
    function onClick(e) {
      if (popupRef.current && !popupRef.current.contains(e.target)) onClose();
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [onClose]);

  // schedule notifications for future events (on mount)
  useEffect(() => {
    // request permission if there is at least one future event not yet notified
    const scheduleAll = () => {
      Object.keys(events || {}).forEach((dateKey) => {
        events[dateKey].forEach((ev) => {
          if (ev.notificationScheduled) return;
          if (!ev.datetime) return;
          const t = new Date(ev.datetime).getTime();
          const now = Date.now();
          const delay = t - now - (ev.notifyBeforeMinutes || 0) * 60000;
          if (delay > 0) {
            // schedule setTimeout (note: will be cleared on reload; this is best-effort)
            ev.notificationScheduled = true;
            setTimeout(() => {
              showNotification(ev.title, ev.notes || "Event reminder");
            }, delay);
          }
        });
      });
      // Save back notificationScheduled changes
      setEvents({ ...events });
    };

    scheduleAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed
  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // build date boxes array
  const dates = [];
  for (let i = 0; i < firstDayIndex; i++) dates.push(null);
  for (let d = 1; d <= daysInMonth; d++) dates.push(d);

  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const goToday = () => setCurrentDate(new Date());

  const toggleDark = () => setDarkMode(!darkMode);

  // event helpers
  const addEvent = (dateKey, ev) => {
    const dayEvents = events[dateKey] ? [...events[dateKey]] : [];
    dayEvents.push(ev);
    const newEvents = { ...events, [dateKey]: dayEvents };
    setEvents(newEvents);
    // schedule notification if applicable
    if (ev.datetime) scheduleNotificationForEvent(ev);
  };

  const updateEvent = (dateKey, idx, ev) => {
    const arr = [...(events[dateKey] || [])];
    arr[idx] = ev;
    setEvents({ ...events, [dateKey]: arr });
  };

  const removeEvent = (dateKey, idx) => {
    const arr = [...(events[dateKey] || [])];
    arr.splice(idx, 1);
    const copy = { ...events };
    if (arr.length) copy[dateKey] = arr;
    else delete copy[dateKey];
    setEvents(copy);
  };

  const toggleImportant = (dateKey, idx) => {
    const arr = [...(events[dateKey] || [])];
    arr[idx].important = !arr[idx].important;
    setEvents({ ...events, [dateKey]: arr });
  };

  const scheduleNotificationForEvent = (ev) => {
    // ask permission and schedule setTimeout if in future
    if (!ev.datetime) return;
    const eventTime = new Date(ev.datetime).getTime();
    const before = (ev.notifyBeforeMinutes || 0) * 60000;
    const delay = eventTime - Date.now() - before;
    if (delay <= 0) return;
    if (Notification && Notification.permission === "granted") {
      setTimeout(() => showNotification(ev.title, ev.notes || "Event reminder"), delay);
    } else if (Notification && Notification.permission !== "denied") {
      Notification.requestPermission().then((perm) => {
        if (perm === "granted") {
          setTimeout(() => showNotification(ev.title, ev.notes || "Event reminder"), delay);
        }
      });
    }
  };

  const showNotification = (title, body) => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
      try {
        new Notification(title, { body });
      } catch (e) {}
    }
  };

  // when opening modal we set date
  const openAddModal = (date) => {
    const dkey = fmt(year, month + 1, date);
    setModalState({ open: true, date: dkey, event: null });
  };

  // Agenda events for current month
  const getMonthEvents = () => {
    const list = [];
    Object.keys(events || {}).forEach((key) => {
      if (!key.startsWith(`${year}-`)) return;
      // filter to same month number (YYYY-MM)
      const [y, m] = key.split("-");
      if (Number(m) !== month + 1) return;
      (events[key] || []).forEach((ev, i) => list.push({ dateKey: key, ev, idx: i }));
    });
    // sort by date/time
    list.sort((a, b) => {
      const ta = a.ev.datetime ? new Date(a.ev.datetime).getTime() : 0;
      const tb = b.ev.datetime ? new Date(b.ev.datetime).getTime() : 0;
      return ta - tb;
    });
    return list;
  };

  return (
    <div className={`calendar-overlay ${darkMode ? "dark" : ""}`}>
      <div
        className={`calendar-box ${isMobile ? "mobile-sheet" : ""}`}
        ref={popupRef}
        role="dialog"
        aria-modal="true"
      >
        <div className="calendar-top">
          <div className="left-controls">
            <button onClick={prevMonth} aria-label="Previous month">‹</button>
            <div className="month-title">{months[month]} {year}</div>
            <button onClick={nextMonth} aria-label="Next month">›</button>
            <button onClick={goToday} className="today-btn">Today</button>
          </div>

          <div className="right-controls">
            <button onClick={() => setView(view === "grid" ? "agenda" : "grid")}>
              {view === "grid" ? "Agenda" : "Grid"}
            </button>
            <button onClick={toggleDark}>{darkMode ? "Light" : "Dark"}</button>
            <button onClick={onClose} className="close-icon">✕</button>
          </div>
        </div>

        {view === "grid" ? (
          <>
            <div className="week-row">
              {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d) => (
                <div key={d} className="weekday">{d}</div>
              ))}
            </div>

            <div className="grid">
              {dates.map((date, idx) => {
                if (date === null) return <div key={idx} className="empty-box" />;

                const dkey = fmt(year, month + 1, date);
                const holiday = holidays[dkey];
                const dayEvents = events[dkey] || [];
                const isToday =
                  date === today.getDate() &&
                  month === today.getMonth() &&
                  year === today.getFullYear();

                return (
                  <div key={idx} className={`date-box ${isToday ? "today" : ""} ${holiday ? "holiday-"+holiday.color : ""}`}>
                    <div className="date-top">
                      <span>{date}</span>
                      <div className="date-actions">
                        <button
                          className="small"
                          title="Add event"
                          onClick={() => openAddModal(date)}
                        >＋</button>
                      </div>
                    </div>

                    <div className="event-list">
                      {dayEvents.slice(0,3).map((ev, i) => (
                        <div key={i} className={`event-pill ${ev.important ? "imp" : ""}`}>
                          <span className="time">{ev.datetime ? new Date(ev.datetime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : ""}</span>
                          <span className="title">{ev.title}</span>
                        </div>
                      ))}
                      {dayEvents.length > 3 && <div className="more">+{dayEvents.length-3} more</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="agenda">
            <h3>Agenda — {months[month]} {year}</h3>
            {getMonthEvents().length === 0 && <div className="empty">No events this month</div>}
            {getMonthEvents().map((item) => (
              <div key={`${item.dateKey}-${item.idx}`} className="agenda-item">
                <div className="agenda-left">
                  <div className="agenda-date">{item.dateKey.split("-").slice(1).join("-")}</div>
                </div>
                <div className="agenda-right">
                  <div className="agenda-title">
                    {item.ev.important && <span className="star">★</span>}
                    {item.ev.title}
                    <div className="agenda-meta">
                      {item.ev.datetime ? new Date(item.ev.datetime).toLocaleString() : "All day"}
                      {item.ev.notifyBeforeMinutes ? ` · Remind ${item.ev.notifyBeforeMinutes}m before` : ""}
                    </div>
                  </div>
                  <div className="agenda-actions">
                    <button onClick={() => { setModalState({ open: true, date: item.dateKey, event: {...item.ev, idx: item.idx} }); }}>Edit</button>
                    <button onClick={() => removeEvent(item.dateKey, item.idx)}>Delete</button>
                    <button onClick={() => toggleImportant(item.dateKey, item.idx)}>{item.ev.important ? "Unstar" : "Star"}</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="holiday-list">
          <h4>Holidays</h4>
          {Object.keys(holidays).map((k) => (
            <div key={k} className="holiday-item">
              <span className={`holiday-dot ${holidays[k].color}`}></span>
              <strong>{k.split("-").slice(1).join("-")}</strong> — {holidays[k].name}
            </div>
          ))}
        </div>

        {/* Event Modal */}
        {modalState.open && (
          <EventModal
            dateKey={modalState.date}
            event={modalState.event}
            onClose={() => setModalState({ open: false, date: null, event: null })}
            onSave={(ev) => {
              if (modalState.event && modalState.event.idx !== undefined) {
                // update existing
                updateEvent(modalState.date, modalState.event.idx, ev);
              } else {
                addEvent(modalState.date, ev);
              }
              setModalState({ open: false, date: null, event: null });
            }}
            onDelete={(idx) => {
              removeEvent(modalState.date, idx);
              setModalState({ open: false, date: null, event: null });
            }}
          />
        )}
      </div>
    </div>
  );
}

/* EventModal inside same file for convenience */
function EventModal({ dateKey, event, onClose, onSave, onDelete }) {
  const isEdit = !!(event && event.idx !== undefined);
  const [title, setTitle] = useState(event?.title || "");
  const [notes, setNotes] = useState(event?.notes || "");
  const [datetime, setDatetime] = useState(event?.datetime ? event.datetime.slice(0,16) : "");
  const [important, setImportant] = useState(event?.important || false);
  const [notifyBeforeMinutes, setNotifyBeforeMinutes] = useState(event?.notifyBeforeMinutes || 0);

  useEffect(() => {
    // ask for notification permission if user toggles notify
    if (notifyBeforeMinutes > 0 && "Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, [notifyBeforeMinutes]);

  const submit = () => {
    if (!title.trim()) return alert("Please add a title");
    const ev = {
      title: title.trim(),
      notes: notes.trim(),
      datetime: datetime ? new Date(datetime).toISOString() : null,
      important,
      notifyBeforeMinutes: Number(notifyBeforeMinutes),
    };
    onSave(ev);
  };

  return (
    <div className="modal-overlay" onMouseDown={(e)=>e.stopPropagation()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{isEdit ? "Edit Event" : `Add Event — ${dateKey}`}</h3>
          <button className="close-icon" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <label>Title<input value={title} onChange={(e)=>setTitle(e.target.value)} /></label>
          <label>Notes<textarea value={notes} onChange={(e)=>setNotes(e.target.value)} /></label>
          <label>Date & time
            <input
              type="datetime-local"
              value={datetime}
              onChange={(e)=>setDatetime(e.target.value)}
            />
          </label>
          <label className="h-inline">
            <input type="checkbox" checked={important} onChange={(e)=>setImportant(e.target.checked)} />
            Mark important
          </label>

          <label>Reminder (minutes before)
            <input type="number" min="0" value={notifyBeforeMinutes} onChange={(e)=>setNotifyBeforeMinutes(e.target.value)} />
          </label>
        </div>

        <div className="modal-actions">
          {isEdit && <button className="danger" onClick={()=>{ if(window.confirm("Delete event?")) { onDelete(event.idx); } }}>Delete</button>}
          <div style={{marginLeft:"auto"}}>
            <button onClick={onClose}>Cancel</button>
            <button onClick={submit} className="primary">{isEdit ? "Save" : "Add"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
