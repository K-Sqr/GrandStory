"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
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

function pollRecording(
  callId: string,
  onSuccess: (url: string) => void,
  onGiveUp: () => void,
  maxAttempts = 15,
) {
  let cancelled = false;

  const poll = async (attempts = 0) => {
    if (cancelled) return;
    try {
      const res = await fetch("/api/get-recording", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callId }),
      });
      if (!res.ok) throw new Error("fetch failed");
      const data = await res.json();
      if (data.recordingUrl) {
        if (!cancelled) onSuccess(data.recordingUrl);
        return;
      }
    } catch { /* will retry */ }

    if (attempts < maxAttempts && !cancelled) {
      const delay = Math.min(5000 * Math.pow(1.4, attempts), 20000);
      setTimeout(() => poll(attempts + 1), delay);
    } else if (!cancelled) {
      onGiveUp();
    }
  };

  setTimeout(() => poll(), 5000);
  return () => { cancelled = true; };
}

function StoryContent() {
  const searchParams = useSearchParams();
  const sharedId = searchParams.get("id");

  const [story, setStory] = useState<StoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [storyId, setStoryId] = useState<string | null>(sharedId);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedRef = useRef(!!sharedId);
  const callIdRef = useRef<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setToast(null), 2500);
  };

  const formatAudioTime = (seconds: number) => {
    if (!isFinite(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  };

  const togglePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleProgressClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const audio = audioRef.current;
      const bar = progressBarRef.current;
      if (!audio || !bar || !audioDuration) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * audioDuration;
    },
    [audioDuration]
  );

  const skipAudio = useCallback((delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + delta));
  }, []);

  // ── Shared view: fetch story from backend ──
  useEffect(() => {
    if (!sharedId) return;

    const fetchShared = async () => {
      try {
        const res = await fetch(`/api/stories/${sharedId}`);
        if (!res.ok) throw new Error("not found");
        const data = await res.json();

        setStory({
          title: data.title,
          subtitle: data.subtitle,
          narrative: data.narrative,
          timeline: data.timeline || [],
          emotions: data.emotions || [],
          quotes: data.quotes || [],
          wisdom: data.wisdom || "",
          closing: data.closing || "",
          imagePrompt: data.imagePrompt,
        });

        if (data.coverImageUrl && !data.coverImageUrl.includes("oaidalleapiprodscus.blob.core.windows.net")) {
          setCoverImage(data.coverImageUrl);
        }
        if (data.recordingUrl) {
          setAudioUrl(data.recordingUrl);
        } else if (data.callId) {
          callIdRef.current = data.callId;
        }
      } catch {
        setError("This story could not be found.");
      } finally {
        setLoading(false);
      }
    };

    fetchShared();
  }, [sharedId]);

  // ── Fresh view: generate story from localStorage ──
  useEffect(() => {
    if (sharedId) return;

    const generateStory = async () => {
      try {
        const raw = localStorage.getItem("grandstory-data");
        if (!raw) {
          setError("No interview data found. Please start an interview first.");
          setLoading(false);
          return;
        }

        const payload = JSON.parse(raw);
        callIdRef.current = payload.callId || null;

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
  }, [sharedId]);

  // ── Recording polling (both modes) ──
  useEffect(() => {
    if (audioUrl) return;

    let cid: string | null = null;

    if (sharedId) {
      cid = callIdRef.current;
      if (!cid || !story) return;
    } else {
      const raw = localStorage.getItem("grandstory-data");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      cid = parsed.callId || null;
      if (!cid) return;
      callIdRef.current = cid;
    }

    setAudioLoading(true);
    setAudioError(false);

    return pollRecording(
      cid!,
      (url) => { setAudioUrl(url); setAudioLoading(false); },
      () => { setAudioLoading(false); setAudioError(true); },
    );
  }, [sharedId, story, audioUrl]);

  // ── Audio element setup ──
  useEffect(() => {
    if (!audioUrl) return;
    const audio = new Audio(audioUrl);
    audio.crossOrigin = "anonymous";
    audio.preload = "metadata";
    audioRef.current = audio;

    const onLoaded = () => setAudioDuration(audio.duration);
    const onTimeUpdate = () => {
      setAudioCurrentTime(audio.currentTime);
      if (audio.duration) setAudioProgress(audio.currentTime / audio.duration);
    };
    const onEnded = () => {
      setIsPlaying(false);
      setAudioProgress(0);
      setAudioCurrentTime(0);
    };
    const onError = () => {
      setAudioError(true);
      setIsPlaying(false);
    };

    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
  }, [audioUrl]);

  // ── Generate cover (fresh view OR shared view with no/expired image) ──
  useEffect(() => {
    if (!story?.imagePrompt) return;
    if (coverImage) return;

    let cancelled = false;
    setCoverLoading(true);

    fetch("/api/generate-cover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: story.imagePrompt }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.statusText)))
      .then((data) => {
        if (!cancelled && data?.url) setCoverImage(data.url);
      })
      .catch((err) => console.error("Cover generation failed:", err))
      .finally(() => {
        if (!cancelled) setCoverLoading(false);
      });

    return () => { cancelled = true; };
  }, [story?.imagePrompt, coverImage]);

  // ── Auto-save to backend after generation ──
  useEffect(() => {
    if (sharedId || !story || savedRef.current) return;
    savedRef.current = true;

    const raw = localStorage.getItem("grandstory-data");
    const parsed = raw ? JSON.parse(raw) : {};

    fetch("/api/stories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...story,
        callId: parsed.callId || null,
        userName: parsed.userName || null,
        lovedOneName: parsed.lovedOneName || null,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.id) {
          setStoryId(data.id);
          window.history.replaceState({}, "", `/story?id=${data.id}`);
        }
      })
      .catch(() => {});
  }, [story, sharedId]);

  // ── Update backend when cover / recording become available ──
  useEffect(() => {
    if (!storyId || sharedId) return;
    if (!coverImage && !audioUrl) return;

    const body: Record<string, string> = {};
    if (coverImage) body.coverImageUrl = coverImage;
    if (audioUrl) body.recordingUrl = audioUrl;

    fetch(`/api/stories/${storyId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => {});
  }, [coverImage, audioUrl, storyId, sharedId]);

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

  const handleShare = async () => {
    if (storyId) {
      const shareUrl = `${window.location.origin}/story?id=${storyId}`;
      await navigator.clipboard.writeText(shareUrl);
      showToast("Link copied to clipboard");
      return;
    }

    if (!story) return;
    showToast("Saving...");

    try {
      const raw = localStorage.getItem("grandstory-data");
      const parsed = raw ? JSON.parse(raw) : {};

      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...story,
          coverImageUrl: coverImage,
          recordingUrl: audioUrl,
          callId: parsed.callId || null,
          userName: parsed.userName || null,
          lovedOneName: parsed.lovedOneName || null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setStoryId(data.id);
        savedRef.current = true;
        window.history.replaceState({}, "", `/story?id=${data.id}`);
        const shareUrl = `${window.location.origin}/story?id=${data.id}`;
        await navigator.clipboard.writeText(shareUrl);
        showToast("Link copied to clipboard");
      } else {
        showToast("Could not save story");
      }
    } catch {
      showToast("Could not save story");
    }
  };

  const retryRecording = () => {
    setAudioError(false);
    setAudioLoading(true);
    const cid = callIdRef.current;
    if (!cid) {
      const raw = localStorage.getItem("grandstory-data");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed.callId) return;
      callIdRef.current = parsed.callId;
    }
    if (!callIdRef.current) return;
    pollRecording(
      callIdRef.current,
      (url) => { setAudioUrl(url); setAudioLoading(false); },
      () => { setAudioLoading(false); setAudioError(true); },
      5,
    );
  };

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="flex flex-col items-center gap-6">
          <div className="h-12 w-48 rounded-full animate-shimmer opacity-60" />
          <h2 className="animate-fade-in font-serif text-3xl font-light text-foreground">
            {sharedId ? "Loading story..." : "Crafting your family\u2019s story..."}
          </h2>
          <p className="animate-fade-in stagger-2 text-sm text-muted opacity-0">
            {sharedId
              ? "Retrieving a cherished memory."
              : "This may take a moment. We\u2019re turning memories into something beautiful."}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="flex max-w-md flex-col items-center gap-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-red-400/40 bg-red-50">
            <svg
              className="h-8 w-8 text-red-500"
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
            className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-white transition-all hover:bg-accent-light"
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

        {/* Audio Player */}
        {(audioUrl || audioLoading || audioError) && (
          <section className="animate-fade-in stagger-2 mb-16 opacity-0 print:hidden">
            <div className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3">
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-accent/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                  </svg>
                  <span className="text-xs font-medium uppercase tracking-wider text-muted">
                    Listen to the conversation
                  </span>
                </div>
                {audioUrl && (
                  <a
                    href={audioUrl}
                    download="grandstory-recording.wav"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-muted transition-colors hover:bg-surface-light hover:text-foreground"
                  >
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Download
                  </a>
                )}
              </div>

              {audioLoading && !audioUrl ? (
                <div className="flex items-center justify-center px-5 py-8">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="w-1 rounded-full bg-accent/40"
                          style={{
                            height: `${12 + Math.sin(i * 1.2) * 6}px`,
                            animation: `audio-bar 1.2s ease-in-out ${i * 0.15}s infinite alternate`,
                          }}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted/60">Preparing recording...</p>
                  </div>
                </div>
              ) : audioError && !audioUrl ? (
                <div className="flex flex-col items-center justify-center gap-3 px-5 py-8">
                  <p className="text-sm text-muted/50">Recording not available yet</p>
                  <button
                    onClick={retryRecording}
                    className="rounded-full border border-accent/20 bg-accent/5 px-5 py-2 text-xs font-medium text-accent transition-colors hover:bg-accent/10"
                  >
                    Try Again
                  </button>
                </div>
              ) : audioUrl ? (
                <div className="px-5 py-5">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => skipAudio(-10)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-light hover:text-foreground"
                      aria-label="Rewind 10 seconds"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                      </svg>
                    </button>

                    <button
                      onClick={togglePlayback}
                      className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-all hover:bg-accent-light hover:shadow-[0_4px_16px_-4px_rgba(77,110,44,0.45)]"
                      aria-label={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? (
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                        </svg>
                      ) : (
                        <svg className="ml-0.5 h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      )}
                    </button>

                    <button
                      onClick={() => skipAudio(10)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-light hover:text-foreground"
                      aria-label="Forward 10 seconds"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l6-6m0 0l-6-6m6 6H9a6 6 0 000 12h3" />
                      </svg>
                    </button>

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div
                        ref={progressBarRef}
                        onClick={handleProgressClick}
                        className="group relative h-1.5 cursor-pointer rounded-full bg-border"
                      >
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-accent/60 transition-[width] duration-100"
                          style={{ width: `${audioProgress * 100}%` }}
                        />
                        <div
                          className="absolute top-1/2 -translate-y-1/2 h-3 w-3 rounded-full border-2 border-accent bg-background opacity-0 transition-opacity group-hover:opacity-100"
                          style={{ left: `calc(${audioProgress * 100}% - 6px)` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] tabular-nums text-muted/50">
                        <span>{formatAudioTime(audioCurrentTime)}</span>
                        <span>{formatAudioTime(audioDuration)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        )}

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
                        <div className="absolute left-0 right-1/2 top-1/2 h-px bg-border emotion-connector" />
                      )}
                      {i < story.emotions.length - 1 && (
                        <div className="absolute left-1/2 right-0 top-1/2 h-px bg-border emotion-connector" />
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
                  className="relative rounded-lg border border-border bg-surface px-8 py-6"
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
        <div className="animate-fade-in stagger-5 opacity-0 border-t border-border pt-12 print:hidden">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
            {/* Download PDF */}
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2.5 rounded-full bg-accent px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-accent-light hover:shadow-[0_8px_24px_-6px_rgba(77,110,44,0.4)]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Download as PDF
            </button>

            {/* Copy Share Link */}
            <button
              onClick={handleShare}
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
              className="inline-flex items-center gap-2.5 rounded-full border border-border px-8 py-3 text-sm font-medium text-muted transition-all hover:border-foreground/20 hover:text-foreground"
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
          <div className="flex items-center gap-2.5 rounded-full border border-border bg-white px-6 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.10)]">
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

export default function StoryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 flex-col items-center justify-center px-6">
          <div className="flex flex-col items-center gap-6">
            <div className="h-12 w-48 rounded-full animate-shimmer opacity-60" />
            <h2 className="animate-fade-in font-serif text-3xl font-light text-foreground">
              Loading...
            </h2>
          </div>
        </div>
      }
    >
      <StoryContent />
    </Suspense>
  );
}
