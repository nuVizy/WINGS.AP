import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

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
