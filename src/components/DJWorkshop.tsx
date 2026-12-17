import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

type Mode = 'out' | 'in';

const DEMO_SECONDS = 8;
const DECK_ONE_BPM = 120;
const DECK_TWO_BPM = { out: 128, in: 120 };

const steps = [
  {
    title: 'Get to know the decks',
    text: 'Load a track on each deck. Play one through the speakers and listen to the other through the headphones.',
  },
  {
    title: 'Find the beat',
    text: 'Count along in fours. Find the first beat of the next track and mark it so you can start there every time. DJs call this a cue point.',
  },
  {
    title: 'Learn to beatmatch',
    text: 'Move the tempo slider until both tracks play at the same speed. Nudge the large wheel on the deck, called the jog wheel, until the beats land together.',
  },
  {
    title: 'Mix two tracks',
    text: 'Listen for the end of a chorus. Start the next track on the count of one, then use the mixer’s volume sliders to fade one track in as the other fades out.',
  },
  {
    title: 'Add your own style',
    text: 'Turn the bass down on one track and bring it up on the other. Try a simple scratch by moving the jog wheel back and forth.',
  },
  {
    title: 'Build a short DJ set',
    text: 'Choose a few tracks, decide the order and practise mixing them together. You can share your set if you want to. There’s no pressure to perform.',
  },
];

function scheduleKick(ctx: AudioContext, out: AudioNode, time: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(45, time + 0.12);
  gain.gain.setValueAtTime(1, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
  osc.connect(gain).connect(out);
  osc.start(time);
  osc.stop(time + 0.26);
}

function scheduleSnare(ctx: AudioContext, out: AudioNode, noise: AudioBuffer, time: number) {
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  src.buffer = noise;
  filter.type = 'highpass';
  filter.frequency.value = 1500;
  gain.gain.setValueAtTime(0.7, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
  src.connect(filter).connect(gain).connect(out);
  src.start(time);
  src.stop(time + 0.13);
}

function BeatDemo() {
  const [playing, setPlaying] = useState<Mode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const deckOneRef = useRef<HTMLSpanElement>(null);
  const deckTwoRef = useRef<HTMLSpanElement>(null);

  const resetDots = () => {
    for (const el of [deckOneRef.current, deckTwoRef.current]) {
      if (el) {
        el.style.transform = 'scale(1)';
        el.style.opacity = '0.35';
      }
    }
  };

  const stop = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    timerRef.current = null;
    frameRef.current = null;
    if (masterRef.current) {
      masterRef.current.disconnect();
      masterRef.current = null;
    }
    resetDots();
    setPlaying(null);
  };

  const play = (mode: Mode) => {
    stop();
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const ctx = ctxRef.current ?? new AudioCtor();
    ctxRef.current = ctx;
    void ctx.resume();

    const master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    masterRef.current = master;

    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.15), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const start = ctx.currentTime + 0.1;
    const periodOne = 60 / DECK_ONE_BPM;
    const periodTwo = 60 / DECK_TWO_BPM[mode];
    for (let t = 0; t < DEMO_SECONDS; t += periodOne) scheduleKick(ctx, master, start + t);
    for (let t = 0; t < DEMO_SECONDS; t += periodTwo) scheduleSnare(ctx, master, noise, start + t);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pulse = (el: HTMLSpanElement | null, elapsed: number, period: number) => {
      if (!el) return;
      const hit = Math.exp(-((elapsed % period) / period) * 6);
      el.style.opacity = String(0.35 + 0.65 * hit);
      if (!reduceMotion) el.style.transform = `scale(${1 + 0.35 * hit})`;
    };
    const tick = () => {
      const elapsed = ctx.currentTime - start;
      if (elapsed >= 0) {
        pulse(deckOneRef.current, elapsed, periodOne);
        pulse(deckTwoRef.current, elapsed, periodTwo);
      }
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);

    timerRef.current = window.setTimeout(stop, (DEMO_SECONDS + 0.4) * 1000);
    setPlaying(mode);
  };

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      void ctxRef.current?.close();
    },
    [],
  );

  const buttons: { mode: Mode; label: string }[] = [
    { mode: 'out', label: 'Out of time' },
    { mode: 'in', label: 'In time' },
  ];

  return (
    <div className="rounded-2xl border border-white/10 bg-brand-black/60 p-8 md:p-10 shadow-2xl">
      <h3 className="text-3xl md:text-4xl font-display uppercase tracking-tighter mb-4">
        Can you hear the difference?
      </h3>
      <p className="text-white/60 text-sm leading-relaxed mb-8">
        Listen to the drums in each example. In the first, the beats drift apart. In the second,
        they land together.
      </p>

      <div className="flex items-center justify-center gap-12 mb-8" aria-hidden="true">
        {[
          { ref: deckOneRef, label: 'Deck 1' },
          { ref: deckTwoRef, label: 'Deck 2' },
        ].map((deck) => (
          <div key={deck.label} className="flex flex-col items-center gap-4">
            <span
              ref={deck.ref}
              className="block w-16 h-16 rounded-full bg-brand-orange"
              style={{ opacity: 0.35 }}
            />
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-white/50">
              {deck.label}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {buttons.map(({ mode, label }) => {
          const active = playing === mode;
          return (
            <button
              key={mode}
              type="button"
              aria-pressed={active}
              onClick={() => (active ? stop() : play(mode))}
              className={`px-6 py-4 rounded-full font-medium uppercase tracking-widest text-xs border transition-all ${
                active
                  ? 'bg-brand-orange border-brand-orange text-white'
                  : 'border-white/25 text-white hover:border-brand-orange hover:text-brand-orange'
              }`}
            >
              {active ? `Stop: ${label}` : `Play: ${label}`}
            </button>
          );
        })}
      </div>

      <p className="text-white/60 text-sm leading-relaxed mt-8">
        If the beats drift apart, young people can hear what’s gone wrong, make a small adjustment
        and hear the difference straight away. Each attempt helps build concentration, patience and
        confidence.
      </p>
    </div>
  );
}

export default function DJWorkshop() {
  return (
    <div id="dj-workshops" className="scroll-mt-28">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center"
      >
        <div className="lg:order-2">
          <span className="text-[10px] font-medium text-brand-orange uppercase tracking-[0.4em] mb-4 block">
            04
          </span>
          <h2 className="text-5xl md:text-6xl font-display uppercase tracking-tighter mb-8">
            DJ Workshops
          </h2>
          <p className="text-white/70 text-base md:text-lg leading-relaxed mb-10 md:border-l border-white/10 md:pl-8">
            How do you get from one track to the next without losing the beat? At Wings AP, young
            people learn to mix on two Pioneer CDJs and a professional DJ mixer. They start with
            music they love and work towards a short DJ set of their own.
          </p>
          <div className="space-y-4 bg-brand-black/50 rounded-2xl p-6 border border-white/5">
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-6">
              <span className="text-[10px] font-medium text-brand-orange uppercase tracking-[0.3em] min-w-[6rem] pt-0.5 shrink-0">
                Suitable for
              </span>
              <p className="text-white/60 text-sm leading-relaxed">
                Young people with no DJ experience, including those who love music but would rather
                stay off the mic.
              </p>
            </div>
            <div className="h-px bg-white/5" />
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-6">
              <span className="text-[10px] font-medium text-brand-orange uppercase tracking-[0.3em] min-w-[6rem] pt-0.5 shrink-0">
                Delivery
              </span>
              <p className="text-white/60 text-sm leading-relaxed">
                Nick shows each young person one skill at a time, then hands over the decks. They
                can experiment, make mistakes and try again at their own pace.
              </p>
            </div>
          </div>
        </div>

        <div className="relative group lg:order-1">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <img
              src="/dj.webp"
              alt="A hand adjusting the mixer on Pioneer DJ decks"
              className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
            />
          </div>
          <div className="absolute -inset-4 border border-brand-orange/20 rounded-2xl -z-10 group-hover:inset-0 transition-all duration-500" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-24"
      >
        <h3 className="text-4xl md:text-5xl font-display uppercase tracking-tighter mb-12">
          Your first DJ set <span className="text-brand-orange">in six steps</span>
        </h3>
        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((step, idx) => (
            <li
              key={step.title}
              className="bg-brand-black/50 rounded-2xl p-8 border border-white/5"
            >
              <span className="text-[10px] font-medium text-brand-orange uppercase tracking-[0.4em] mb-4 block">
                0{idx + 1}
              </span>
              <h4 className="text-xl font-heading mb-3">{step.title}</h4>
              <p className="text-white/60 text-sm leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-16 max-w-3xl">
          <BeatDemo />
        </div>
        <div className="mt-12">
          <Link
            to="/contact"
            className="inline-block bg-brand-orange text-white px-12 py-5 rounded-full font-medium uppercase tracking-widest text-xs hover:bg-white hover:text-brand-black transition-all"
          >
            Enquire about DJ workshops
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
