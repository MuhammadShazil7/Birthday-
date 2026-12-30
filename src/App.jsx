import { useEffect, useRef, useState } from 'react';
import config from './config.js';
import { useScrollVar, tilt, burst, playTune } from './fx.js';
import { Sky, Petals, Name, Letter, Memories, Voice, useCountdown } from './extras.jsx';
import { Magic, MicBlow, PopGame, Lanterns } from './advanced.jsx';

function Splash({ onOpen }) {
  const [leaving, setLeaving] = useState(false);
  const left = useCountdown();
  const locked = config.lockUntilBirthday && left !== null;
  const open = () => {
    if (leaving || locked) return;
    setLeaving(true);
    burst(innerWidth / 2, innerHeight / 2, 140);
    setTimeout(onOpen, 900);
  };
  return (
    <div className={`splash ${leaving ? 'leaving' : ''}`}>
      <Sky />
      <Petals />
      <div className="cube-wrap" aria-hidden="true">
        <div className="cube">
          {['🎂', '🎉', '🎁', '🎈', '✨', '💖'].map((e, i) => <span key={i} className={`face f${i}`}>{e}</span>)}
        </div>
      </div>
      <p className="hand">a little surprise for</p>
      <Name text={config.name} />
      {left ? (
        <div className="count" role="timer" aria-label="Time until your birthday">
          {Object.entries(left).map(([k, v]) => <div key={k}><b>{v}</b><small>{k}</small></div>)}
        </div>
      ) : <p className="hand">today is your day! 🎉</p>}
      <button className="btn" onClick={open} disabled={locked} autoFocus>{locked ? 'Opens on 1st January 🔒' : 'Open your surprise'}</button>
    </div>
  );
}

function Balloons() {
  const colors = ['#ff4d8d', '#ffc145', '#5ee6c5', '#9d7bff', '#4db8ff', '#ff7a45', '#ff4d8d', '#ffc145'];
  return (
    <div className="balloons" aria-hidden="true">
      {colors.map((c, i) => (
        <i key={i} style={{ '--c': c, left: `${(i * 13 + 3) % 96}%`, animationDelay: `${-i * 2.3}s`, animationDuration: `${13 + (i % 4) * 3}s`, scale: `${0.6 + (i % 3) * 0.2}` }} />
      ))}
    </div>
  );
}

function Cake() {
  const [out, setOut] = useState(false);
  return (
    <button className={`cake ${out ? 'out' : ''}`} aria-label={out ? 'Light the candles again' : 'Blow out the candles'}
      onClick={(e) => { if (!out) { const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 20); } setOut(!out); }}>
      <span className="candles">{[0, 1, 2, 3, 4].map((i) => <i key={i}><b /></i>)}</span>
      <span className="tier t1" /><span className="tier t2" /><span className="tier t3" /><span className="plate" />
      <span className="hint">{out ? 'Wish made! Tap to relight' : 'Make a wish and tap the cake'}</span>
    </button>
  );
}

function Hero() {
  const ref = useScrollVar('pin');
  return (
    <header className="hero" ref={ref}>
      <div className="hero-stick">
        <div className="hero-title">
          <p className="hand">happy birthday</p>
          <Name text={config.name} />
          <p>{config.intro}</p>
        </div>
        <Cake />
        <MicBlow />
      </div>
    </header>
  );
}

function Section({ title, sub, children }) {
  const ref = useScrollVar();
  return (
    <section className="section reveal" ref={ref}>
      <h2>{title}</h2>
      <p className="sub">{sub}</p>
      {children}
    </section>
  );
}

function Card({ card, index, onOpen }) {
  const ref = useScrollVar();
  return (
    <div className="card-slot" ref={ref} style={{ '--dir': index % 2 ? -1 : 1 }}>
      <button className="card" style={{ '--c': card.color }} onClick={() => onOpen(card)} {...tilt}>
        <span className="emoji">{card.emoji}</span>
        <strong>{card.title}</strong>
        <small>Tap to open</small>
      </button>
    </div>
  );
}

// A greeting card that swings open in 3D
function CardModal({ card, onClose }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeRef = useRef(null);
  const close = () => { setOpen(false); setClosing(true); setTimeout(onClose, 700); };
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current.focus();
    const t = setTimeout(() => { setOpen(true); burst(innerWidth / 2, innerHeight / 3, 50); }, 450);
    const key = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { e.preventDefault(); closeRef.current.focus(); }
    };
    addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { clearTimeout(t); removeEventListener('keydown', key); document.body.style.overflow = ''; previous?.focus({ preventScroll: true }); };
  }, []);
  return (
    <div className={`modal ${closing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label={card.title} onClick={close}>
      <div className={`greeting ${open ? 'open' : ''}`} style={{ '--c': card.color }} onClick={(e) => e.stopPropagation()}>
        <div className="inside">
          <h3>{card.title}</h3>
          <p>{card.text}</p>
          <em>With love, {config.from}</em>
        </div>
        <div className="cover">
          <div className="front"><span className="emoji">{card.emoji}</span><strong>{card.title}</strong></div>
          <div className="back"><span className="emoji">{card.emoji}</span></div>
        </div>
      </div>
      <button className="btn close" ref={closeRef} onClick={close}>Close card</button>
    </div>
  );
}

function Ring({ onOpen }) {
  const ref = useScrollVar('pin');
  const n = config.reasons.length;
  // keyboard users: scroll the ring so the focused card faces front
  const show = (i) => {
    const el = ref.current;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * (i / (n - 1)), behavior: 'smooth' });
  };
  return (
    <section className="ring-section" ref={ref} style={{ '--n': n }}>
      <div className="ring-stick">
        <h2>Why you are special</h2>
        <p className="sub">Scroll to spin the ring. Tap a card to open it.</p>
        <div className="stage">
          <div className="ring">
            {config.reasons.map((r, i) => (
              <button key={r.title} className="panel" style={{ '--i': i, '--c': r.color }} onClick={() => onOpen(r)}
                onFocus={(e) => e.target.matches(':focus-visible') && show(i)}>
                <span className="emoji">{r.emoji}</span><strong>{r.title}</strong>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Gift({ gift }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="gift-slot">
      <button className={`gift ${open ? 'open' : ''}`} style={{ '--c': gift.color, '--r': gift.ribbon }} aria-label={open ? gift.label : 'Unwrap gift'}
        onClick={(e) => { if (!open) { const r = e.currentTarget.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 40); } setOpen(!open); }}>
        <span className="prize">{gift.prize}</span>
        <span className="box">
          <i className="side s-front" /><i className="side s-right" /><i className="side s-back" /><i className="side s-left" /><i className="side s-bottom" />
          <span className="lid"><i className="side l-top" /><i className="side l-front" /><i className="side l-right" /><i className="side l-back" /><i className="side l-left" /><b>🎀</b></span>
        </span>
      </button>
      <p aria-live="polite">{open ? gift.label : 'Tap to unwrap'}</p>
    </div>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [card, setCard] = useState(null);
  const [playing, setPlaying] = useState(false);
  const tune = useRef(null);

  const stop = () => {
    if (!tune.current) return;
    clearTimeout(tune.current.timer);
    tune.current.ctx.close();
    tune.current = null;
    setPlaying(false);
  };
  const toggle = () => {
    if (playing) return stop();
    const t = playTune();
    if (!t) return;
    tune.current = { ...t, timer: setTimeout(stop, t.ms) };
    setPlaying(true);
  };

  if (!started) return <Splash onOpen={() => { setStarted(true); scrollTo(0, 0); toggle(); }} />;

  return (
    <main>
      <Magic />
      <Sky />
      <Petals />
      <Balloons />
      <button className="music" onClick={toggle}>{playing ? '⏸ Stop music' : '🎵 Play music'}</button>
      <Hero />
      <Letter />
      <Voice onPlay={stop} />
      <Section title="Cards for you" sub="Each one has something inside.">
        <div className="grid">{config.cards.map((c, i) => <Card key={c.title} card={c} index={i} onOpen={setCard} />)}</div>
      </Section>
      <Ring onOpen={setCard} />
      <Memories />
      <PopGame />
      <Lanterns />
      <Section title="Your gifts" sub="Go on, unwrap them.">
        <div className="gifts">{config.gifts.map((g) => <Gift key={g.label} gift={g} />)}</div>
      </Section>
      <Section title={`Happy birthday, ${config.name}!`} sub={`Made with love by ${config.from}`}>
        <button className="btn" onClick={() => [0, 1, 2, 3, 4].forEach((i) => setTimeout(() => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.2 + Math.random() * 0.4)), i * 350))}>Start the fireworks</button>
      </Section>
      {card && <CardModal card={card} onClose={() => setCard(null)} />}
    </main>
  );
}
