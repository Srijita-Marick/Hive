import Link from "next/link";
import { Wallet, ClipboardCheck, MessageSquare, ArrowRight, Home, Calendar, ShieldCheck, Zap, Heart } from "lucide-react";
import { AnimateOnScroll } from "@/components/landing/animate-on-scroll";
import { BeeScroll } from "@/components/landing/bee-scroll";
import { LandingNav } from "@/components/landing/landing-nav";

const FEATURES = [
  {
    number: "01",
    icon: Wallet,
    title: "Split expenses",
    description: "No awkward IOU conversations. Track who owes what, settle up with a tap, and move on with your life.",
    bg: "bg-[#f8f4e4]",
    rotate: "-rotate-1",
  },
  {
    number: "02",
    icon: ClipboardCheck,
    title: "Share the chores",
    description: "A fair rotation nobody has to argue about. Whose turn is it to take out the trash? It's written down.",
    bg: "bg-[#f8f4e4]",
    rotate: "rotate-1",
  },
  {
    number: "03",
    icon: MessageSquare,
    title: "Keep it in one place",
    description: "House announcements, reminders, and grocery runs — all separate from your personal chats.",
    bg: "bg-[#f8f4e4]",
    rotate: "-rotate-1",
  },
];

const EXTRAS = [
  { icon: Calendar, title: "Shared calendar" },
  { icon: Home, title: "Find sublets" },
  { icon: ShieldCheck, title: "Private & secure" },
  { icon: Zap, title: "Real-time sync" },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#fbf9f2] text-[#1b1c18] selection:bg-[#f59e0b] selection:text-[#613b00]">
      {/* Paper grain overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-[1] mix-blend-multiply opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <BeeScroll />
      <LandingNav />

      <main className="relative pt-24">
        {/* ───── HERO ───── */}
        <section className="relative px-5 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-24">
          <div className="animate-blob-1 pointer-events-none absolute -left-20 top-40 h-64 w-64 rounded-full bg-[#f59e0b]/15 blur-3xl" />
          <div className="animate-blob-2 pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-[#8ab0ff]/15 blur-3xl" />

          <div className="relative mx-auto max-w-4xl">
            {/* Eyebrow — hand-written style */}
            <div className="animate-hero-1 mb-6 flex items-center gap-3 text-sm">
              <svg width="40" height="10" viewBox="0 0 40 10" fill="none">
                <path d="M2 5 Q 10 1 20 5 T 38 5" stroke="#855300" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className="font-serif italic text-[#855300]">for the house you share</span>
            </div>

            {/* Big editorial headline */}
            <h1 className="animate-hero-2 font-serif text-[2.5rem] font-bold leading-[1] tracking-tight text-[#1d1c13] sm:text-[4.5rem] md:text-[6rem] lg:text-[7rem]">
              Living{" "}
              <span className="italic text-[#855300]">together</span>
              <br />
              <span className="inline-block">shouldn't be</span>{" "}
              <span className="relative inline-block">
                <span className="text-[#1d1c13] line-through decoration-[#855300]/60 decoration-[3px]">
                  chaos
                </span>
              </span>
              <span className="ml-1 inline-block text-[#f59e0b]">.</span>
            </h1>

            <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <p className="animate-hero-3 max-w-md font-serif text-lg leading-relaxed text-[#534434] sm:text-xl">
                Track what's owed, whose turn it is, and what the fridge needs — all before anyone has to
                <span className="italic"> &ldquo;we need to talk.&rdquo;</span>
              </p>

              <div className="animate-hero-4 flex flex-col items-start gap-3">
                <Link href="/login">
                  <button className="group inline-flex items-center gap-2 rounded-full bg-[#f59e0b] px-7 py-4 text-base font-bold text-[#613b00] shadow-[4px_4px_0_rgba(27,28,24,1)] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_rgba(27,28,24,1)] active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_rgba(27,28,24,1)]">
                    Join the Hive
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </Link>
                <div className="flex items-center gap-2 pl-2 text-xs font-serif italic text-[#867461]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M4 16 Q 8 4 14 8 M14 8 L 10 6 M14 8 L 12 12" stroke="#867461" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  free forever · no card
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───── ABOUT / MANIFESTO ───── */}
        <section className="relative mx-auto max-w-5xl px-5 py-16 sm:px-6 sm:py-24">
          <AnimateOnScroll>
            <div className="relative grid gap-10 md:grid-cols-5 md:gap-12">
              <div className="md:col-span-2">
                <div className="md:sticky md:top-28">
                  <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#867461]">
                    ※ What's this?
                  </span>
                  <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-[#1d1c13] sm:text-4xl">
                    A quiet little
                    <br />
                    <span className="italic text-[#855300]">app</span> for loud houses.
                  </h2>
                </div>
              </div>
              <div className="space-y-5 md:col-span-3 md:space-y-6">
                <p className="font-serif text-lg leading-relaxed text-[#534434] sm:text-xl">
                  We built Hive because our own kitchen had sticky notes, a group chat nobody read, and a running tally on the back of an envelope.
                </p>
                <p className="font-serif text-lg leading-relaxed text-[#534434] sm:text-xl">
                  It's not another <em>productivity tool</em>. It's the quiet bit of infrastructure that makes sharing a home feel less like a roommate simulator and more like{" "}
                  <span className="bg-[#f59e0b]/30 px-1">actually living with friends</span>.
                </p>
                <div className="flex items-center gap-3 pt-2 font-serif text-sm italic text-[#867461] sm:text-base">
                  <span className="h-px w-10 bg-[#867461]" />
                  <span>made by students, for students</span>
                </div>
              </div>
            </div>
          </AnimateOnScroll>
        </section>

        {/* ───── FEATURES (asymmetric, hand-pinned) ───── */}
        <section id="features" className="relative mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
          <AnimateOnScroll>
            <div className="mb-10 max-w-2xl sm:mb-16">
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#867461]">
                § The three things
              </span>
              <h2 className="mt-4 font-serif text-4xl font-bold leading-tight text-[#1d1c13] sm:text-5xl md:text-6xl">
                Everything a <span className="italic">shared home</span> needs.{" "}
                <span className="text-[#f59e0b]">Nothing it doesn't.</span>
              </h2>
            </div>
          </AnimateOnScroll>

          <div className="grid gap-6 sm:gap-10 md:grid-cols-3">
            {FEATURES.map(({ number, icon: Icon, title, description, bg, rotate }, i) => (
              <AnimateOnScroll key={title} delay={i * 150}>
                <div
                  className={`group relative flex h-full flex-col ${bg} md:${rotate} rounded-sm p-6 shadow-[4px_4px_0_rgba(27,28,24,0.08)] transition-transform hover:rotate-0 hover:shadow-[8px_8px_0_rgba(27,28,24,0.12)] sm:p-8 sm:shadow-[6px_6px_0_rgba(27,28,24,0.08)]`}
                  style={{ border: "1.5px solid rgba(27,28,24,0.12)" }}
                >
                  <div className="mb-4 flex items-start justify-between sm:mb-6">
                    <Icon className="h-7 w-7 text-[#855300] sm:h-8 sm:w-8" strokeWidth={1.6} />
                    <span className="font-serif text-4xl font-bold text-[#f59e0b]/40 sm:text-5xl">{number}</span>
                  </div>
                  <h3 className="mb-2 font-serif text-xl font-bold leading-tight text-[#1d1c13] sm:mb-3 sm:text-2xl">{title}</h3>
                  <p className="font-serif text-sm leading-relaxed text-[#534434] sm:text-base">{description}</p>
                </div>
              </AnimateOnScroll>
            ))}
          </div>

          {/* Small extras row */}
          <AnimateOnScroll>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-[#d8c3ad]/40 pt-8 text-sm text-[#867461] sm:mt-14 sm:gap-x-10 sm:gap-y-4 sm:pt-10">
              <span className="font-mono text-xs uppercase tracking-wider">+ plus</span>
              {EXTRAS.map(({ icon: Icon, title }) => (
                <span key={title} className="inline-flex items-center gap-2 font-serif italic">
                  <Icon className="h-4 w-4 text-[#855300]" strokeWidth={1.6} />
                  {title}
                </span>
              ))}
            </div>
          </AnimateOnScroll>
        </section>

        {/* ───── TESTIMONIAL (editorial pull quote) ───── */}
        <section id="testimonial" className="relative mx-auto max-w-4xl px-5 py-16 sm:px-6 sm:py-24">
          <AnimateOnScroll>
            <div className="relative">
              <span className="absolute -top-2 left-0 font-serif text-[7rem] leading-none text-[#f59e0b]/30 sm:-top-4 sm:text-[12rem] md:text-[16rem]">
                &ldquo;
              </span>
              <blockquote className="relative pl-3 pt-12 sm:pl-4 sm:pt-20 md:pl-16">
                <p className="font-serif text-2xl italic leading-snug text-[#1d1c13] sm:text-3xl md:text-5xl">
                  Hive turned our messy house dynamic into a harmonious home. We actually look forward to Sunday brunch now.
                </p>
                <footer className="mt-8 flex items-center gap-4 sm:mt-10 sm:gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f59e0b] font-serif text-base font-bold text-white shadow-[3px_3px_0_rgba(27,28,24,1)] sm:h-14 sm:w-14 sm:text-lg">
                    SM
                  </div>
                  <div>
                    <p className="font-serif text-base font-bold text-[#1d1c13] sm:text-lg">Sarah Mitchell</p>
                    <p className="font-serif text-xs italic text-[#534434] sm:text-sm">roommate since '22 · Brooklyn</p>
                  </div>
                </footer>
              </blockquote>
            </div>
          </AnimateOnScroll>
        </section>

        {/* ───── CTA ───── */}
        <section id="pricing" className="relative mx-auto max-w-5xl px-5 py-16 sm:px-6 sm:py-24">
          <AnimateOnScroll>
            <div className="relative overflow-hidden border-2 border-[#1b1c18] bg-[#855300] p-8 text-center shadow-[6px_6px_0_rgba(27,28,24,1)] sm:p-20 sm:shadow-[10px_10px_0_rgba(27,28,24,1)]">
              <div
                className="absolute inset-0 opacity-25"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100'%3E%3Cpath d='M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100' fill='none' stroke='%23fbbf24' stroke-width='1.5' stroke-opacity='0.4'/%3E%3C/svg%3E")`,
                  backgroundSize: "56px 100px",
                }}
              />
              <div className="relative">
                <Heart className="mx-auto mb-4 h-7 w-7 text-[#f59e0b] sm:mb-6 sm:h-8 sm:w-8" strokeWidth={1.6} />
                <h2 className="font-serif text-3xl font-bold leading-tight text-white sm:text-5xl md:text-7xl">
                  Move in,
                  <br />
                  <span className="italic">not around each other.</span>
                </h2>
                <Link href="/login" className="mt-8 inline-block sm:mt-10">
                  <button className="inline-flex items-center gap-2 rounded-full bg-[#f59e0b] px-8 py-4 text-base font-bold text-[#613b00] shadow-[4px_4px_0_rgba(27,28,24,1)] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_rgba(27,28,24,1)] sm:px-10 sm:text-lg">
                    Start your Hive
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
              </div>
            </div>
          </AnimateOnScroll>
        </section>
      </main>

      {/* ───── FOOTER ───── */}
      <footer className="relative border-t border-dashed border-[#d8c3ad] px-6 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-serif text-2xl font-bold italic text-[#1d1c13]">
              Hive
            </Link>
            <span className="font-serif text-xs italic text-[#867461]">est. 2026</span>
          </div>
          <div className="flex flex-wrap gap-6 font-serif text-sm italic text-[#534434]">
            <a href="#" className="hover:text-[#855300]">terms</a>
            <a href="#" className="hover:text-[#855300]">privacy</a>
            <a href="#" className="hover:text-[#855300]">support</a>
          </div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#867461]">
            © 2026 · made with care
          </p>
        </div>
      </footer>
    </div>
  );
}
