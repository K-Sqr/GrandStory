"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

interface TimelineEvent {
  period: string;
  event: string;
}

interface EmotionPoint {
  moment: string;
  emotion: "happy" | "sad" | "nostalgic" | "proud" | "funny";
}

interface StoryData {
  title: string;
  subtitle: string;
  narrative: string;
  timeline: TimelineEvent[];
  emotions: EmotionPoint[];
  quotes: string[];
  wisdom: string;
  closing: string;
  imagePrompt?: string;
}

const EMOTION_COLORS: Record<string, string> = {
  happy: "#f0c040",
  sad: "#6b9bd2",
  nostalgic: "#c4956a",
  proud: "#9b7bb8",
  funny: "#5bbf8c",
};

export default function StoryPage() {
  const [story, setStory] = useState<StoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setToast(null), 2500);
  };

  const storyToPlainText = (s: StoryData) => {
    const parts = [
      s.title,
      s.subtitle,
      "",
      s.narrative,
      "",
      "TIMELINE",
      ...s.timeline.map((t) => `${t.period}: ${t.event}`),
      "",
      "MEMORABLE QUOTES",
      ...s.quotes.map((q) => `"${q}"`),
      "",
      "WISDOM",
      `"${s.wisdom}"`,
      "",
      s.closing,
      "",
      "--- Created with GrandStory ---",
    ];
    return parts.join("\n");
  };

  useEffect(() => {
    const generateStory = async () => {
      try {
        const raw = localStorage.getItem("grandstory-data");
        if (!raw) {
          setError("No interview data found. Please start an interview first.");
          setLoading(false);
          return;
        }

        const payload = JSON.parse(raw);
        const res = await fetch("/api/generate-story", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          throw new Error("Failed to generate story");
        }

        const data = await res.json();
        setStory(data);
      } catch {
        setError(
          "Something went wrong while crafting your story. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    generateStory();
  }, []);

  useEffect(() => {
    if (!story?.imagePrompt) return;

    let cancelled = false;
    setCoverLoading(true);

    fetch("/api/generate-cover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: story.imagePrompt }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.url) setCoverImage(data.url);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setCoverLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [story?.imagePrompt]);

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="flex flex-col items-center gap-6">
          <div className="h-12 w-48 rounded-full animate-shimmer opacity-60" />
          <h2 className="animate-fade-in font-serif text-3xl font-light text-foreground">
            Crafting your family&apos;s story...
          </h2>
          <p className="animate-fade-in stagger-2 text-sm text-muted opacity-0">
            This may take a moment. We&apos;re turning memories into something
            beautiful.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="flex max-w-md flex-col items-center gap-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10">
            <svg
              className="h-8 w-8 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
          </div>
          <p className="text-lg text-foreground">{error}</p>
          <Link
            href="/start"
            className="rounded-full border border-accent/30 bg-accent/10 px-6 py-3 text-sm font-medium text-accent transition-all hover:bg-accent/20"
          >
            Start a New Interview
          </Link>
        </div>
      </div>
    );
  }

  if (!story) return null;

  return (
    <div className="flex flex-1 flex-col items-center px-6 py-16 md:py-24">
      <article className="w-full max-w-2xl">
        {/* Cover Image */}
        {coverImage ? (
          <div className="animate-fade-in-slow relative -mx-6 mb-12 overflow-hidden sm:mx-0 sm:rounded-xl cover-image-wrapper print:mx-0 print:rounded-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImage}
              alt={`Illustrated scene from ${story.title}`}
              className="w-full aspect-video object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent print:hidden" />
          </div>
        ) : coverLoading ? (
          <div className="relative -mx-6 mb-12 overflow-hidden sm:mx-0 sm:rounded-xl print:hidden">
            <div className="flex aspect-video w-full items-center justify-center bg-surface/50">
              <div className="flex flex-col items-center gap-3">
                <div className="h-6 w-28 rounded-full animate-shimmer opacity-40" />
                <p className="text-xs text-muted/40 animate-fade-in-slow">
                  Painting your story...
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Title */}
        <header className="animate-fade-in mb-16 text-center">
          <h1 className="font-serif text-4xl leading-tight font-light tracking-tight text-foreground sm:text-5xl">
            {story.title}
          </h1>
          <p className="mt-4 text-lg italic text-accent">{story.subtitle}</p>
          <div className="mx-auto mt-8 h-px w-24 bg-linear-to-r from-transparent via-accent/50 to-transparent print:hidden" />
          <div className="hidden print:block print-ornament" aria-hidden="true">
            &#8212;&#8201;&#9830;&#8201;&#8212;
          </div>
        </header>

        {/* Narrative */}
        <section className="animate-fade-in stagger-2 mb-20 opacity-0">
          {story.narrative.split("\n\n").map((paragraph, i) => (
            <p
              key={i}
              className="mb-6 text-lg leading-relaxed text-foreground/80 last:mb-0"
            >
              {paragraph}
            </p>
          ))}
        </section>

        {/* Timeline */}
        {story.timeline && story.timeline.length > 0 && (
          <section className="animate-fade-in stagger-3 mb-20 opacity-0">
            <h2 className="mb-8 font-serif text-2xl font-light text-foreground">
              Timeline
            </h2>
            <div className="relative pl-8 timeline-container">
              <div className="absolute left-[7px] top-2 bottom-2 w-px bg-accent/20 timeline-line" />
              {story.timeline.map((item, i) => (
                <div key={i} className="relative mb-8 last:mb-0 timeline-item">
                  <div className="absolute -left-8 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-accent/50 bg-background timeline-dot" />
                  <p className="text-sm font-medium uppercase tracking-wider text-accent timeline-period">
                    {item.period}
                  </p>
                  <p className="mt-1 text-foreground/70 timeline-event">{item.event}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Emotional Journey */}
        {story.emotions && story.emotions.length > 0 && (
          <section className="animate-fade-in stagger-3 mb-20 opacity-0 emotional-journey">
            <h2 className="mb-8 font-serif text-2xl font-light text-foreground">
              Emotional Journey
            </h2>
            <div className="relative">
              <div className="flex items-start">
                {story.emotions.map((e, i) => (
                  <div
                    key={i}
                    className="group flex flex-1 flex-col items-center min-w-0"
                  >
                    <div className="relative flex w-full items-center justify-center h-8">
                      {i > 0 && (
                        <div className="absolute left-0 right-1/2 top-1/2 h-px bg-white/10 emotion-connector" />
                      )}
                      {i < story.emotions.length - 1 && (
                        <div className="absolute left-1/2 right-0 top-1/2 h-px bg-white/10 emotion-connector" />
                      )}
                      <div
                        className="relative z-10 h-3 w-3 rounded-full ring-[3px] ring-background emotion-dot"
                        style={{
                          backgroundColor: EMOTION_COLORS[e.emotion],
                          boxShadow: `0 0 12px ${EMOTION_COLORS[e.emotion]}40`,
                        }}
                      />
                    </div>
                    <span
                      className="mt-1 text-[10px] font-semibold uppercase tracking-widest emotion-label"
                      style={{ color: EMOTION_COLORS[e.emotion] }}
                    >
                      {e.emotion}
                    </span>
                    <p className="mt-1 text-center text-[11px] leading-snug text-muted/70 px-1 line-clamp-2 emotion-moment">
                      {e.moment}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Quotes */}
        {story.quotes && story.quotes.length > 0 && (
          <section className="animate-fade-in stagger-4 mb-20 opacity-0">
            <h2 className="mb-8 font-serif text-2xl font-light text-foreground">
              Memories
            </h2>
            <div className="flex flex-col gap-6">
              {story.quotes.map((quote, i) => (
                <blockquote
                  key={i}
                  className="relative rounded-lg border border-white/5 bg-surface px-8 py-6"
                >
                  <span className="absolute -top-3 left-5 font-serif text-5xl leading-none text-accent/30">
                    &ldquo;
                  </span>
                  <p className="relative z-10 text-lg italic leading-relaxed text-foreground/80">
                    {quote}
                  </p>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* Wisdom */}
        {story.wisdom && (
          <section className="animate-fade-in stagger-5 mb-20 opacity-0">
            <h2 className="mb-6 font-serif text-2xl font-light text-foreground">
              Wisdom
            </h2>
            <div className="rounded-xl border border-accent/20 bg-linear-to-br from-accent/8 to-accent/2 px-8 py-8 wisdom-box">
              <p className="text-xl leading-relaxed font-light italic text-foreground">
                &ldquo;{story.wisdom}&rdquo;
              </p>
            </div>
          </section>
        )}

        {/* Closing */}
        {story.closing && (
          <p className="animate-fade-in stagger-5 mb-16 text-center text-lg italic text-muted opacity-0 closing-text">
            {story.closing}
          </p>
        )}

        {/* Print-only footer */}
        <div className="hidden print:block print-footer" aria-hidden="true">
          Created with GrandStory
        </div>

        {/* Actions */}
        <div className="animate-fade-in stagger-5 opacity-0 border-t border-white/5 pt-12 print:hidden">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            {/* Download PDF */}
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2.5 rounded-full bg-accent px-8 py-3 text-sm font-semibold text-background transition-all hover:bg-accent-light hover:shadow-[0_0_30px_-5px_var(--accent)]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Download as PDF
            </button>

            {/* Copy Share Link */}
            <button
              onClick={() => {
                const shareUrl = `${window.location.origin}/story?id=gs_${Date.now().toString(36)}`;
                navigator.clipboard.writeText(shareUrl);
                showToast("Link copied to clipboard");
              }}
              className="inline-flex items-center gap-2.5 rounded-full border border-accent/30 bg-accent/10 px-8 py-3 text-sm font-medium text-accent transition-all hover:bg-accent/20"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-3.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.343 8.57" />
              </svg>
              Copy Share Link
            </button>

            {/* Email Story */}
            <a
              href={`mailto:?subject=${encodeURIComponent(story.title + " — A GrandStory")}&body=${encodeURIComponent(storyToPlainText(story))}`}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/10 px-8 py-3 text-sm font-medium text-foreground/70 transition-all hover:border-white/20 hover:text-foreground"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              Email This Story
            </a>
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              href="/start"
              className="text-sm text-muted transition-colors hover:text-foreground"
            >
              Start Another Story
            </Link>
          </div>
        </div>
      </article>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-toast">
          <div className="flex items-center gap-2.5 rounded-full border border-accent/30 bg-surface px-6 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
            <svg className="h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            <span className="text-sm font-medium text-foreground">{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
