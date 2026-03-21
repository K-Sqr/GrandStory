"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface TimelineEvent {
  period: string;
  event: string;
}

interface StoryData {
  title: string;
  subtitle: string;
  narrative: string;
  timeline: TimelineEvent[];
  quotes: string[];
  wisdom: string;
  closing: string;
}

export default function StoryPage() {
  const [story, setStory] = useState<StoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        {/* Title */}
        <header className="animate-fade-in mb-16 text-center">
          <h1 className="font-serif text-4xl leading-tight font-light tracking-tight text-foreground sm:text-5xl">
            {story.title}
          </h1>
          <p className="mt-4 text-lg italic text-accent">{story.subtitle}</p>
          <div className="mx-auto mt-8 h-px w-24 bg-linear-to-r from-transparent via-accent/50 to-transparent" />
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
            <div className="relative pl-8">
              <div className="absolute left-[7px] top-2 bottom-2 w-px bg-accent/20" />
              {story.timeline.map((item, i) => (
                <div key={i} className="relative mb-8 last:mb-0">
                  <div className="absolute -left-8 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-accent/50 bg-background" />
                  <p className="text-sm font-medium uppercase tracking-wider text-accent">
                    {item.period}
                  </p>
                  <p className="mt-1 text-foreground/70">{item.event}</p>
                </div>
              ))}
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
            <div className="rounded-xl border border-accent/20 bg-linear-to-br from-accent/8 to-accent/2 px-8 py-8">
              <p className="text-xl leading-relaxed font-light italic text-foreground">
                &ldquo;{story.wisdom}&rdquo;
              </p>
            </div>
          </section>
        )}

        {/* Closing */}
        {story.closing && (
          <p className="animate-fade-in stagger-5 mb-16 text-center text-lg italic text-muted opacity-0">
            {story.closing}
          </p>
        )}

        {/* Actions */}
        <div className="animate-fade-in stagger-5 flex flex-col items-center gap-4 border-t border-white/5 pt-12 opacity-0 sm:flex-row sm:justify-center">
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: story.title,
                  text: `${story.title} — ${story.subtitle}`,
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert("Link copied to clipboard!");
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-8 py-3 text-sm font-medium text-accent transition-all hover:bg-accent/20"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
            Share This Story
          </button>
          <Link
            href="/start"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 px-8 py-3 text-sm font-medium text-foreground/70 transition-all hover:border-white/20 hover:text-foreground"
          >
            Start Another Story
          </Link>
        </div>
      </article>
    </div>
  );
}
