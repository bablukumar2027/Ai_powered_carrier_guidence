import React, { useEffect, useRef, useState } from "react";
import "./StatsCounter.css";

const counters = [
  { id: 1, label: "STUDENTS ENROLLED", target: 100000,},
  { id: 2, label: "INSTITUTIONS", target: 5000, },
  { id: 3, label: "NGOs", target: 20000, },
  { id: 4, label: "COUNSELLORS", target: 15000, },
];

export default function StatsCounter() {
  const ref = useRef(null);
  const [start, setStart] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setStart(true);
      },
      { threshold: 0.4 }
    );

    if (ref.current) observer.observe(ref.current);
  }, []);

  return (
    <div className="stats-wrapper" ref={ref}>
      {counters.map((item) => (
        <CounterBox
          key={item.id}
          label={item.label}
          target={item.target}
          start={start}
          emoji={item.emoji}
        />
      ))}
    </div>
  );
}

function CounterBox({ label, target, start, emoji }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;

    const duration = 2000;
    const step = target / (duration / 20);

    const interval = setInterval(() => {
      setCount((prev) => {
        if (prev + step >= target) {
          clearInterval(interval);
          return target;
        }
        return prev + step;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [start, target]);

  return (
    <div className="stat-box">
      <div className="stat-emoji">{emoji}</div>
      <h2 className="stat-number">{Math.floor(count).toLocaleString()}+</h2>
      <p className="stat-label">{label}</p>
    </div>
  );
}
