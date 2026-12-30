import { useEffect, useRef } from 'react';

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smoothly writes --p to the element.
// mode "enter": 0 when the element enters the screen, 1 when it is settled.
// mode "pin": 0..1 across a tall sticky section.
export function useScrollVar(mode = 'enter') {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (reduced()) { el.style.setProperty('--p', mode === 'pin' ? 0 : 1); if (mode !== 'pin') return; }
    let cur = null, raf;
    const tick = () => {
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      let t = mode === 'pin' ? -r.top / (r.height - vh) : (vh - r.top) / (vh * 0.55);
      t = Math.min(1, Math.max(0, t));
      cur = cur === null || reduced() ? t : cur + (t - cur) * 0.09;
      el.style.setProperty('--p', cur.toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [mode]);
  return ref;
}

export const tilt = {
  onPointerMove(e) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -16}deg`);
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
  },
  onPointerLeave(e) {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  },
};

export function burst(x = innerWidth / 2, y = innerHeight / 2, n = 90) {
  if (reduced()) return;
  const colors = ['#ff4d8d', '#ffc145', '#5ee6c5', '#9d7bff', '#fff4e6'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'confetti';
    s.style.background = colors[i % colors.length];
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 260;
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 120;
    s.animate([
      { transform: 'translate(0,0) rotate3d(1,1,0,0deg)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate3d(1,1,0,400deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx * 1.2}px,${dy + 320}px) rotate3d(1,1,0,900deg)`, opacity: 0 },
    ], { duration: 1500 + Math.random() * 1000, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => s.remove();
  }
}

// Happy Birthday tune made with the Web Audio API, so no mp3 file is needed.
export function playTune() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx();
  const G = 392, A = 440, B = 494, C = 523, D = 587, E = 659, F = 698, G2 = 784;
  const song = [[G,.75],[G,.25],[A,1],[G,1],[C,1],[B,2],[G,.75],[G,.25],[A,1],[G,1],[D,1],[C,2],
    [G,.75],[G,.25],[G2,1],[E,1],[C,1],[B,1],[A,2],[F,.75],[F,.25],[E,1],[C,1],[D,1],[C,2]];
  let t = ctx.currentTime + 0.1;
  for (const [f, beats] of song) {
    const len = beats * 0.45;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + len);
    t += len;
  }
  return { ctx, ms: (t - ctx.currentTime) * 1000 };
}
