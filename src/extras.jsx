import { useEffect, useRef, useState } from 'react';
import config from './config.js';
import { reduced, useScrollVar, tilt, burst } from './fx.js';

// Twinkling stars with fireworks, drawn on one canvas behind the page
export function Sky() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    let w, h, raf, next = 60, frame = 0, sparks = [], stars = [];
    const size = () => {
      const d = Math.min(devicePixelRatio, 2);
      w = innerWidth; h = innerHeight;
      c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
      stars = Array.from({ length: Math.min(220, (w * h) / 6000) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.5 + 0.3, t: Math.random() * 7, d: Math.random() * 0.8 + 0.2 }));
    };
    const draw = () => {
      frame++;
      x.clearRect(0, 0, w, h);
      for (const s of stars) {
        x.globalAlpha = 0.35 + Math.abs(Math.sin(s.t + frame * 0.015 * s.d)) * 0.65;
        x.fillStyle = '#ffe9d6';
        x.beginPath();
        x.arc(s.x, (((s.y - scrollY * s.d * 0.2) % h) + h) % h, s.r, 0, 7);
        x.fill();
      }
      if (!reduced() && frame > next) {
        next = frame + 90 + Math.random() * 120;
        const fx = w * (0.1 + Math.random() * 0.8), fy = h * (0.1 + Math.random() * 0.35);
        const hue = [340, 25, 45, 280][(Math.random() * 4) | 0];
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * 6.283, v = 1 + Math.random() * 2.6;
          sparks.push({ x: fx, y: fy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue });
        }
      }
      sparks = sparks.filter((p) => p.life > 0);
      for (const p of sparks) {
        p.x += p.vx; p.y += p.vy; p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.025; p.life -= 0.013;
        x.globalAlpha = Math.max(0, p.life) * 0.8;
        x.strokeStyle = `hsl(${p.hue} 100% 72%)`;
        x.lineWidth = 2;
        x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 4, p.y - p.vy * 4); x.stroke();
      }
      x.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    size(); draw();
    addEventListener('resize', size);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }, []);
  return <canvas className="sky" ref={ref} aria-hidden="true" />;
}

export function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 23 + 4) % 100}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${11 + (i % 5) * 2.5}s`, scale: `${0.6 + (i % 4) * 0.2}` }} />
      ))}
    </div>
  );
}

export function Name({ text }) {
  return (
    <h1 className="name" aria-label={text}>
      {[...text].map((l, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{l}</span>)}
    </h1>
  );
}

const pad = (n) => String(n).padStart(2, '0');

// Time left until the next birthday; null on the day itself
export function useCountdown() {
  const get = () => {
    const now = new Date();
    const m = config.birthMonth - 1, d = config.birthDay;
    if (now.getMonth() === m && now.getDate() === d) return null;
    let next = new Date(now.getFullYear(), m, d);
    if (next < now) next = new Date(now.getFullYear() + 1, m, d);
    const s = Math.floor((next - now) / 1000);
    return { Days: Math.floor(s / 86400), Hours: pad(Math.floor(s / 3600) % 24), Minutes: pad(Math.floor(s / 60) % 60), Seconds: pad(s % 60) };
  };
  const [left, setLeft] = useState(get);
  useEffect(() => { const t = setInterval(() => setLeft(get()), 1000); return () => clearInterval(t); }, []);
  return left;
}

export function Letter() {
  const ref = useScrollVar();
  const [open, setOpen] = useState(false);
  return (
    <section className="section reveal" ref={ref}>
      <h2>A letter, just for you</h2>
      <p className="sub">{open ? 'Read it slowly.' : 'Break the seal to open it.'}</p>
      {!open ? (
        <button className="envelope" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); setOpen(true); }} aria-label="Open the letter" {...tilt}>
          <span className="flap" /><span className="seal">{config.name[0]}</span>
        </button>
      ) : (
        <div className="paper">
          {config.letter.map((l, i) => <p key={i} style={{ animationDelay: `${0.5 + i * 0.9}s` }}>{l}</p>)}
          <p className="sign" style={{ animationDelay: `${0.5 + config.letter.length * 0.9}s` }}>{config.from}</p>
        </div>
      )}
    </section>
  );
}

function Polaroid({ m, i }) {
  const ref = useScrollVar();
  const [flip, setFlip] = useState(false);
  return (
    <div className="pol-slot" ref={ref} style={{ '--dir': i % 2 ? -1 : 1 }}>
      <button className={`polaroid ${flip ? 'flip' : ''}`} onClick={() => setFlip(!flip)} aria-label={`${m.caption}. Tap to flip`}>
        <span className="pf">
          {m.photo ? <img src={m.photo} alt={m.caption} /> : <span className="ph">{m.emoji}</span>}
          <em>{m.caption}</em>
        </span>
        <span className="pb"><em>You make this memory special, {config.name} 💗</em></span>
      </button>
    </div>
  );
}

export function Memories() {
  const ref = useScrollVar();
  return (
    <section className="section reveal" ref={ref}>
      <h2>Little memories</h2>
      <p className="sub">Tap a picture to flip it.</p>
      <div className="pols">{config.memories.map((m, i) => <Polaroid key={i} m={m} i={i} />)}</div>
    </section>
  );
}

export function Voice({ onPlay }) {
  const ref = useScrollVar();
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const toggle = () => {
    const a = audio.current;
    if (playing) return a.pause();
    onPlay();
    a.play().catch(() => setMissing(true));
  };
  return (
    <section className="section reveal" ref={ref}>
      <h2>Hear it from me</h2>
      <p className="sub">{missing ? `${config.from}'s voice note is on its way.` : 'Put your earphones in, then press play.'}</p>
      <div className={`voice ${playing ? 'on' : ''}`}>
        <button onClick={toggle} disabled={missing} aria-label={playing ? 'Pause voice note' : 'Play voice note'}>{playing ? '⏸' : '▶'}</button>
        <div className="wave" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--h': `${25 + ((i * 37) % 75)}%`, animationDelay: `${-i * 0.11}s` }} />)}</div>
      </div>
      <audio ref={audio} src={config.voice} preload="metadata" onError={() => setMissing(true)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </section>
  );
}
