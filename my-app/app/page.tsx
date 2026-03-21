import Link from "next/link";

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6">
      {/* Subtle warm glow background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/3 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/6 blur-[140px]" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="relative z-10 flex max-w-2xl flex-col items-center text-center">
        <p className="animate-fade-in stagger-1 mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-accent opacity-0">
          A keepsake for generations
        </p>

        <h1 className="animate-fade-in stagger-2 font-serif text-5xl leading-[1.15] font-light tracking-tight text-foreground opacity-0 sm:text-6xl md:text-7xl">
          Every family has a story{" "}
          <span className="italic text-accent">worth saving.</span>
        </h1>

        <p className="animate-fade-in stagger-3 mt-8 max-w-lg text-lg leading-relaxed text-muted opacity-0">
          GrandStory uses AI to interview your loved ones and turn their
          memories into a beautiful digital keepsake.
        </p>

        <Link
          href="/start"
          className="animate-fade-in stagger-4 group mt-12 inline-flex items-center gap-3 rounded-full bg-accent px-8 py-4 text-sm font-semibold tracking-wide text-white opacity-0 transition-all duration-300 hover:bg-accent-light hover:shadow-[0_8px_30px_-6px_rgba(77,110,44,0.5)]"
        >
          Start a Story
          <svg
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 8l4 4m0 0l-4 4m4-4H3"
            />
          </svg>
        </Link>

        {/* Trust badges */}
        <div className="animate-fade-in stagger-5 mt-16 flex items-center gap-8 opacity-0">
          {[
            { label: "No sign-up needed" },
            { label: "Free to use" },
            { label: "5-minute interview" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-muted/70">
              {i > 0 && <span className="h-1 w-1 rounded-full bg-border mr-6" />}
              <svg className="h-3 w-3 text-accent" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Decorative bottom section */}
      <div className="animate-fade-in stagger-5 absolute bottom-12 left-0 right-0 opacity-0 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="grid grid-cols-3 gap-4 opacity-60">
            {[
              { emoji: "🎙️", text: "Voice interview" },
              { emoji: "✍️", text: "AI-crafted story" },
              { emoji: "📖", text: "Beautiful keepsake" },
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5 text-center">
                <span className="text-xl">{step.emoji}</span>
                <span className="text-xs font-medium text-muted">{step.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
