import Link from "next/link";
import ArrowDivider from "./components/ArrowDivider";

export default function Home() {
  return (
    <main className="overflow-x-hidden">

      {/* ─────────────────────────────────────────
          HERO
      ───────────────────────────────────────── */}
      <section className="relative min-h-[calc(100vh-65px)] overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-1/2 h-[500px] w-[600px] -translate-y-1/2 rounded-full bg-accent/5 blur-[140px]" />
        </div>

        <div className="relative z-10 mx-auto flex h-full min-h-[calc(100vh-65px)] max-w-7xl flex-col items-center gap-12 px-6 py-16 lg:flex-row lg:items-center lg:gap-16 lg:py-0">

          {/* Left — text */}
          <div className="flex flex-1 flex-col items-start text-left">
            {/* Hackathon badge */}
            <div className="animate-fade-in stagger-1 mb-8 inline-flex items-center gap-2.5 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 opacity-0">
              <img src="https://umsousercontent.com/lib_QhiHnpUEVZqhzVmX/fe2kie0zzmyxd029.png" alt="" className="h-4 w-4 rounded-sm object-contain" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Northland Hackathon
              </span>
            </div>

            <h1 className="animate-fade-in stagger-2 font-serif text-5xl font-light leading-[1.1] tracking-tight text-foreground opacity-0 sm:text-6xl xl:text-7xl">
              Every family has a story{" "}
              <em className="not-italic text-accent">worth saving.</em>
            </h1>

            <p className="animate-fade-in stagger-3 mt-8 max-w-lg text-xl leading-relaxed text-muted opacity-0">
              GrandStory uses AI to interview your loved ones and turn their
              memories into a beautiful, permanent keepsake — in just 5 minutes.
            </p>

            <div className="animate-fade-in stagger-4 mt-12 flex flex-col items-start gap-4 opacity-0 sm:flex-row sm:items-center">
              <Link
                href="/start"
                className="group inline-flex items-center gap-3 rounded-full bg-accent px-8 py-4 text-sm font-semibold tracking-wide text-white transition-all duration-300 hover:bg-accent-light hover:shadow-[0_12px_40px_-8px_rgba(77,110,44,0.5)]"
              >
                Try the Live Demo
                <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <span className="text-sm text-muted">No account · Free · 5 min</span>
            </div>
          </div>

          {/* Right — hero image */}
          <div className="animate-fade-in stagger-3 relative flex-1 opacity-0 lg:max-w-[52%]">
            {/* Decorative bg blob behind image */}
            <div className="absolute -inset-6 rounded-[2rem] bg-accent/6 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl shadow-2xl ring-1 ring-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hero-memories.png"
                alt="Vintage family photos, letters, and keepsakes spread on a table"
                className="h-full w-full object-cover"
                style={{ aspectRatio: "4/3" }}
              />
              {/* Subtle vignette at bottom to bleed into page */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background/30 to-transparent" />
            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="animate-fade-in stagger-5 absolute bottom-10 left-1/2 -translate-x-1/2 opacity-0">
          <div className="flex flex-col items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted/50">Scroll</span>
            <div className="h-8 w-px bg-linear-to-b from-border to-transparent" />
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────
          THE PROBLEM (hackathon context)
      ───────────────────────────────────────── */}
      <section className="py-10" style={{ background: "linear-gradient(135deg, #4d6e2c 0%, #3a5220 50%, #2a3d18 100%)" }}>
        <div className="mx-auto max-w-4xl px-6 text-center">
          <p className="text-base leading-relaxed text-white/80">
            <span className="font-semibold text-white">The problem we set out to solve:</span>{" "}
            Every year, millions of family stories disappear forever. Not because families don&apos;t care —
            but because no one ever thinks to ask, or knows where to start.
          </p>
        </div>
      </section>

      {/* Arrow 1 — problem → feature */}
      <div className="flex justify-center -mt-8 -mb-16 pointer-events-none select-none">
        <ArrowDivider flip />
      </div>

      {/* ─────────────────────────────────────────
          FEATURE SPLIT — Stacked Photo Cards
      ───────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-28 md:py-36">
        <div className="flex flex-col items-center gap-16 lg:flex-row lg:items-center lg:gap-20">

          {/* Stacked story cards */}
          <div className="relative flex-shrink-0 h-[440px] w-[340px] md:h-[520px] md:w-[400px]">
            {/* Back card */}
            <div
              className="absolute inset-0 overflow-hidden rounded-3xl shadow-xl"
              style={{ transform: "rotate(-8deg) translate(-18px, 22px)" }}
            >
              <div className="h-full w-full bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-100">
                <div className="flex h-full flex-col p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-2 w-2 rounded-full bg-amber-400" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-600/60">Family Archive</span>
                  </div>
                  <div className="flex-1 flex items-center justify-center">
                    <div className="w-full space-y-2">
                      {[80, 60, 90, 50, 70].map((w, i) => (
                        <div key={i} className="h-2.5 rounded-full bg-amber-200/80" style={{ width: `${w}%` }} />
                      ))}
                    </div>
                  </div>
                  <div className="mt-auto">
                    <div className="h-12 w-12 rounded-full bg-amber-200/60 mb-3" />
                    <div className="h-3 w-28 rounded-full bg-amber-200/80" />
                    <div className="mt-1 h-2.5 w-20 rounded-full bg-amber-200/50" />
                  </div>
                </div>
              </div>
            </div>

            {/* Middle card */}
            <div
              className="absolute inset-0 overflow-hidden rounded-3xl shadow-xl"
              style={{ transform: "rotate(-3deg) translate(-6px, 10px)" }}
            >
              <div className="h-full w-full bg-gradient-to-br from-emerald-50 via-green-100 to-teal-50">
                <div className="flex h-full flex-col p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700/60">Timeline</span>
                  </div>
                  <div className="flex-1 space-y-3 pt-2">
                    {["1962 — Born in Havana", "1981 — Moved to New York", "1989 — Opened the bakery", "2003 — Grandchildren arrive"].map((item) => (
                      <div key={item} className="flex items-start gap-3">
                        <div className="mt-1 h-2 w-2 shrink-0 rounded-full border-2 border-emerald-400 bg-white" />
                        <span className="text-xs text-emerald-800/70 font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-auto text-xs text-emerald-700/40 font-medium">Rosa&apos;s Story · 2024</div>
                </div>
              </div>
            </div>

            {/* Front card — polaroid style */}
            <div
              className="absolute inset-0 overflow-hidden rounded-3xl shadow-2xl"
              style={{ transform: "rotate(2deg)" }}
            >
              <div className="h-full w-full bg-gradient-to-br from-stone-50 via-amber-50 to-stone-100">
                <div className="h-52 w-full bg-gradient-to-br from-amber-200 via-orange-100 to-amber-300 relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: "radial-gradient(circle at 30% 70%, rgba(180,100,0,0.4) 0%, transparent 60%), radial-gradient(circle at 70% 30%, rgba(100,150,50,0.3) 0%, transparent 50%)",
                    }}
                  />
                </div>
                <div className="p-5">
                  <p className="font-serif text-base italic leading-relaxed text-foreground/75">
                    &ldquo;I remember the summer I met your grandfather at the market in Havana...&rdquo;
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center">
                      <svg className="h-3 w-3 text-accent" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
                      </svg>
                    </div>
                    <span className="text-xs font-semibold text-muted">Rosa Mendez · 84 years old</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: text */}
          <div className="max-w-xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              What we built
            </p>
            <h2 className="font-serif text-4xl font-light leading-[1.15] text-foreground md:text-5xl">
              Stories that would have been lost — now kept forever.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              Our AI interviewer asks the questions families forget to ask. The result is a richly written narrative, a visual timeline, and an audio recording — all crafted automatically from a single conversation.
            </p>
            <ul className="mt-8 space-y-3">
              {[
                "Beautifully written narrative, not just a transcript",
                "Emotional journey timeline with key life moments",
                "Full audio recording of the conversation",
                "Downloadable as a PDF keepsake",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <svg className="mt-0.5 h-5 w-5 shrink-0 text-accent" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-foreground/80">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex items-center gap-4">
              <Link
                href="/start"
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition-all duration-200 hover:bg-foreground/85"
              >
                See It In Action
              </Link>
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border transition-all hover:border-foreground/20">
                <svg className="h-5 w-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────
          TECH STACK / BUILD STATS
      ───────────────────────────────────────── */}
      <section className="py-16" style={{ background: "linear-gradient(135deg, #8b4513 0%, #a0522d 40%, #6b3410 100%)" }}>
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              { number: "7", label: "Languages supported" },
              { number: "5 min", label: "Average interview" },
              { number: "100%", label: "AI-generated story" },
              { number: "3", label: "AI models working together" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center text-center">
                <span className="font-serif text-4xl font-light text-white md:text-5xl">
                  {stat.number}
                </span>
                <span className="mt-2 text-sm text-white/50">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Arrow 2 — stats → how it works */}
      <div className="flex justify-center -mt-8 -mb-16 pointer-events-none select-none">
        <ArrowDivider />
      </div>

      {/* ─────────────────────────────────────────
          HOW IT WORKS
      ───────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-6 py-28">
        <div className="mb-16 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            How it works
          </p>
          <h2 className="font-serif text-4xl font-light text-foreground md:text-5xl">
            From conversation to keepsake
          </h2>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Set the stage",
              description: "Enter your loved one's name, relationship, and any topics you'd like explored. Takes under a minute.",
              icon: (
                <svg className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              ),
            },
            {
              step: "02",
              title: "AI leads the interview",
              description: "Story — our voice AI — calls your loved one and guides a warm, natural conversation. Powered by Vapi + Claude.",
              icon: (
                <svg className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                </svg>
              ),
            },
            {
              step: "03",
              title: "Receive your keepsake",
              description: "A beautifully crafted story, timeline, quotes, wisdom, cover image, and audio recording — ready to share or print.",
              icon: (
                <svg className="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              ),
            },
          ].map((item) => (
            <div key={item.step} className="group rounded-2xl border border-border bg-surface p-8 transition-all duration-300 hover:border-accent/30 hover:shadow-lg">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                  {item.icon}
                </div>
                <span className="font-serif text-4xl font-light text-border">{item.step}</span>
              </div>
              <h3 className="mb-3 font-serif text-xl font-light text-foreground">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────────────────────────────────
          TECH STACK CALLOUT
      ───────────────────────────────────────── */}
      <section className="py-16" style={{ background: "linear-gradient(135deg, #e8f0dc 0%, #f5f9ee 50%, #e0eccc 100%)" }}>
        <div className="mx-auto max-w-4xl px-6 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent/80">
            Built with
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {["Next.js", "Vapi AI", "Claude AI", "DALL·E 3", "TypeScript", "Tailwind CSS"].map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-accent/20 bg-white/70 px-4 py-1.5 text-sm font-medium text-accent"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Arrow 3 — tech stack → CTA */}
      <div className="flex justify-center -mt-8 -mb-16 pointer-events-none select-none">
        <ArrowDivider flip />
      </div>

      {/* ─────────────────────────────────────────
          BOTTOM CTA
      ───────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-6 py-28">
        <div className="relative overflow-hidden rounded-3xl px-10 py-16 text-center md:px-20" style={{ background: "linear-gradient(135deg, #2a4018 0%, #3a5220 50%, #1c2e10 100%)" }}>
          <div className="pointer-events-none absolute inset-0 opacity-8"
            style={{
              backgroundImage: "radial-gradient(circle at 20% 80%, rgba(255,255,255,0.06) 1px, transparent 1px), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.06) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-1.5">
              <img src="https://umsousercontent.com/lib_QhiHnpUEVZqhzVmX/fe2kie0zzmyxd029.png" alt="" className="h-5 w-5 object-contain" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Northland Hackathon · Live Demo</span>
            </div>
            <h2 className="font-serif text-4xl font-light leading-tight text-background md:text-5xl">
              Try it right now.
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-lg text-background/60">
              No account, no credit card. Start an interview and see a full AI-crafted story in under 5 minutes.
            </p>
            <Link
              href="/start"
              className="mt-10 inline-flex items-center gap-3 rounded-full bg-background px-9 py-4 text-sm font-semibold text-foreground transition-all duration-300 hover:bg-background/90 hover:shadow-[0_12px_40px_-8px_rgba(255,255,255,0.25)]"
            >
              Start a Story — Free
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <div className="mt-8 flex items-center justify-center gap-6 text-xs text-white/30">
              <span>Works in 7 languages</span>
              <span>·</span>
              <span>Done in 5 minutes</span>
              <span>·</span>
              <span>Northland Hackathon</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 print:hidden">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-6 sm:flex-row sm:justify-between">
          <span className="font-serif text-lg font-semibold text-foreground">GrandStory</span>
          <p className="text-xs text-muted/60">
            Built at Northland Hackathon · Preserving family memories with AI
          </p>
        </div>
      </footer>

    </main>
  );
}
