import { useEffect, useRef, useState } from 'react';
import config from './config.js';
import { burst, reduced } from './fx.js';

// Soft aurora, scroll progress bar and a sparkle trail that follows the finger or mouse
export function Magic() {
  const bar = useRef(null);
  useEffect(() => {
    let last = 0;
    const scroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    const move = (e) => {
      if (reduced() || e.timeStamp - last < 60) return;
      last = e.timeStamp;
      const s = document.createElement('i');
      s.className = 'spark';
      s.textContent = '✦';
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    };
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('pointermove', move);
    scroll();
    return () => { removeEventListener('scroll', scroll); removeEventListener('pointermove', move); };
  }, []);
  return (<><div className="aurora" aria-hidden="true" /><div className="progress" ref={bar} aria-hidden="true" /></>);
}

// Blow into the microphone to put the candles out
export function MicBlow() {
  const [state, setState] = useState('idle');
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);
  const listen = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const an = ctx.createAnalyser();
      ctx.createMediaStreamSource(stream).connect(an);
      const data = new Uint8Array(an.fftSize);
      let loud = 0, raf;
      stop.current = () => { cancelAnimationFrame(raf); stream.getTracks().forEach((t) => t.stop()); ctx.close(); stop.current = () => {}; };
      const tick = () => {
        an.getByteTimeDomainData(data);
        const level = Math.sqrt(data.reduce((a, v) => a + (v - 128) ** 2, 0) / data.length);
        loud = level > 28 ? loud + 1 : 0;
        if (loud > 8) { document.querySelector('.cake:not(.out)')?.click(); stop.current(); setState('idle'); return; }
        raf = requestAnimationFrame(tick);
      };
      setState('on');
      tick();
    } catch { setState('blocked'); }
  };
  return (
    <button className="mic" onClick={listen} disabled={state !== 'idle'}>
      {state === 'on' ? 'Listening… blow now 🌬️' : state === 'blocked' ? 'Mic not available, tap the cake' : 'Or blow them out with your mic 🎤'}
    </button>
  );
}

export function PopGame() {
  const notes = config.balloonNotes;
  const [popped, setPopped] = useState([]);
  const colors = ['#ff4d8d', '#ffc145', '#5ee6c5', '#9d7bff', '#4db8ff', '#ff7a45'];
  const pop = (i, e) => {
    if (popped.includes(i)) return;
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 40);
    setPopped([...popped, i]);
  };
  return (
    <section className="section">
      <h2>Pop the balloons</h2>
      <p className="sub" aria-live="polite">{popped.length === notes.length ? `You found them all, ${config.name}! 💖` : `${popped.length} of ${notes.length} found`}</p>
      <div className="pop-grid">
        {notes.map((n, i) => (
          <button key={i} className={`pop ${popped.includes(i) ? 'done' : ''}`} style={{ '--c': colors[i % colors.length], '--i': i }}
            onClick={(e) => pop(i, e)} aria-label={popped.includes(i) ? n : `Pop balloon ${i + 1}`}>
            <span>{popped.includes(i) ? n : ''}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function Lanterns() {
  const [wish, setWish] = useState('');
  const [sent, setSent] = useState([]);
  const release = (e) => {
    e.preventDefault();
    if (!wish.trim()) return;
    setSent([...sent.slice(-5), { id: Date.now(), text: wish.trim(), x: 10 + Math.random() * 65 }]);
    setWish('');
  };
  return (
    <section className="section">
      <h2>Send a wish to the sky</h2>
      <p className="sub">Write it, release it, watch it float.</p>
      <div className="lantern-sky" aria-live="polite">
        {sent.map((l) => <div key={l.id} className="lantern" style={{ left: `${l.x}%` }}>{l.text}</div>)}
      </div>
      <form className="wish" onSubmit={release}>
        <input value={wish} onChange={(e) => setWish(e.target.value)} maxLength={40} placeholder="My wish is…" aria-label="Your wish" />
        <button className="btn">Release lantern</button>
      </form>
    </section>
  );
}
