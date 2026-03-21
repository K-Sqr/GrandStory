import Link from "next/link";

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/4 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/4 blur-[120px]" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-accent/20 to-transparent" />
      </div>

      <div className="relative z-10 flex max-w-2xl flex-col items-center text-center">
        <p className="animate-fade-in stagger-1 mb-6 text-xs font-medium uppercase tracking-[0.3em] text-accent opacity-0">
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
          className="animate-fade-in stagger-4 group mt-12 inline-flex items-center gap-3 rounded-full border border-accent/30 bg-accent/10 px-8 py-4 text-sm font-medium tracking-wide text-accent opacity-0 transition-all duration-300 hover:border-accent/60 hover:bg-accent/20 hover:shadow-[0_0_30px_-5px_var(--accent)]"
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

        <div className="animate-fade-in stagger-5 mt-20 flex items-center gap-8 text-xs text-muted/60 opacity-0">
          <span>No sign-up needed</span>
          <span className="h-1 w-1 rounded-full bg-muted/40" />
          <span>Free to use</span>
          <span className="h-1 w-1 rounded-full bg-muted/40" />
          <span>5-minute interview</span>
        </div>
      </div>
    </div>
  );
}
