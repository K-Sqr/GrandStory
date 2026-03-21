"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

interface FormData {
  userName: string;
  lovedOneName: string;
  relationship: string;
  origin: string;
  topics: string;
  language: string;
}

interface TranscriptMessage {
  role: string;
  content: string;
}

const RELATIONSHIPS = [
  "Grandmother",
  "Grandfather",
  "Mother",
  "Father",
  "Uncle",
  "Aunt",
  "Other",
];

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Espa\u00f1ol" },
  { code: "ar", label: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629" },
  { code: "so", label: "Soomaali" },
  { code: "fr", label: "Fran\u00e7ais" },
  { code: "zh", label: "\u4e2d\u6587" },
  { code: "hi", label: "\u0939\u093f\u0928\u094d\u0926\u0940" },
];

export default function StartPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    userName: "",
    lovedOneName: "",
    relationship: "",
    origin: "",
    topics: "",
    language: "en",
  });
  const [callActive, setCallActive] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [isConnecting, setIsConnecting] = useState(false);
  const transcriptRef = useRef<TranscriptMessage[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vapiRef = useRef<any>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const formDataRef = useRef(formData);

  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);

  const handleCallEnd = useCallback(() => {
    setCallActive(false);
    setIsConnecting(false);
    if (timerRef.current) clearInterval(timerRef.current);

    const transcript = transcriptRef.current
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    if (!transcript.trim()) return;

    const storyPayload = {
      transcript,
      userName: formDataRef.current.userName,
      lovedOneName: formDataRef.current.lovedOneName,
      relationship: formDataRef.current.relationship,
    };

    localStorage.setItem("grandstory-data", JSON.stringify(storyPayload));
    router.push("/story");
  }, [router]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (vapiRef.current) {
        vapiRef.current.stop();
        vapiRef.current = null;
      }
    };
  }, []);

  const startCall = async () => {
    setIsConnecting(true);
    transcriptRef.current = [];

    try {
      const { default: Vapi } = await import("@vapi-ai/web");
      const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY!);
      vapiRef.current = vapi;

      vapi.on("call-start", () => {
        setCallActive(true);
        setIsConnecting(false);
        setCallSeconds(0);
        timerRef.current = setInterval(() => {
          setCallSeconds((s) => s + 1);
        }, 1000);
      });

      vapi.on("call-end", handleCallEnd);

      vapi.on("error", () => {
        handleCallEnd();
      });

      vapi.on("message", (msg: Record<string, unknown>) => {
        if (
          msg.type === "transcript" &&
          msg.transcriptType === "final" &&
          typeof msg.transcript === "string"
        ) {
          transcriptRef.current.push({
            role: msg.role as string,
            content: msg.transcript,
          });
        }
      });

      const { userName, lovedOneName, relationship, origin, topics, language } = formData;
      const langLabel = LANGUAGES.find((l) => l.code === language)?.label ?? "English";

      const firstMessages: Record<string, string> = {
        en: `Hi ${lovedOneName}, I'm Story. ${userName} wanted me to help capture some of your amazing memories — think of me as a friendly listener. There's no wrong answers, I just love hearing people's stories. So tell me — where did you grow up?`,
        es: `Hola ${lovedOneName}, soy Story — un guardián de recuerdos. ${userName} quería que te ayudara a capturar algunos de tus recuerdos más increíbles. No hay respuestas incorrectas aquí, me encanta escuchar las historias de la gente. Cuéntame — ¿dónde creciste?`,
        ar: `مرحباً ${lovedOneName}، أنا ستوري — حارس الذكريات. ${userName} أراد مني مساعدتك في حفظ بعض ذكرياتك الرائعة. لا توجد إجابات خاطئة هنا، أحب سماع قصص الناس. أخبرني — أين نشأت؟`,
        so: `Salaan ${lovedOneName}, waxaan ahay Story — ilaaliye xusuuseed. ${userName} wuxuu doonayay inaan ku caawiyo inaad qabato xusuustaada. Jawaab khaldan ma jirto halkan, waan jeclahay inaan maqlo sheekooyin dadka. Ii sheeg — xaggee ku kortay?`,
        fr: `Bonjour ${lovedOneName}, je suis Story — un gardien de souvenirs. ${userName} voulait que je vous aide à capturer vos merveilleux souvenirs. Il n'y a pas de mauvaises réponses ici, j'adore écouter les histoires des gens. Dites-moi — où avez-vous grandi ?`,
        zh: `你好 ${lovedOneName}，我是 Story —— 一个记忆守护者。${userName} 希望我帮助你记录一些珍贵的回忆。这里没有错误的答案，我喜欢听人们的故事。告诉我——你在哪里长大的？`,
        hi: `नमस्ते ${lovedOneName}, मैं Story हूँ — एक यादों का रखवाला। ${userName} चाहते थे कि मैं आपकी कुछ अद्भुत यादों को संजोने में मदद करूँ। यहाँ कोई गलत जवाब नहीं है, मुझे लोगों की कहानियाँ सुनना बहुत पसंद है। बताइए — आप कहाँ बड़े हुए?`,
      };

      await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!, {
        variableValues: {
          userName,
          lovedOneName,
          relationship,
          origin: origin || "not specified",
          topics: topics || "general life stories",
          language: langLabel,
        },
        firstMessage: firstMessages[language] ?? firstMessages.en,
      });
    } catch (err) {
      console.error("Failed to start Vapi call:", err);
      setIsConnecting(false);
      setCallActive(false);
    }
  };

  const endCall = () => {
    if (vapiRef.current) {
      vapiRef.current.stop();
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const isFormValid = formData.userName && formData.lovedOneName && formData.relationship;

  if (callActive || isConnecting) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="flex flex-col items-center gap-8">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <div className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-accent/30" />
            <div className="animate-pulse-ring absolute inset-3 rounded-full border border-accent/20 [animation-delay:0.5s]" />
            <div className="animate-pulse-core h-20 w-20 rounded-full bg-linear-to-br from-accent/40 to-accent/10 shadow-[0_0_60px_10px_var(--accent-dark)]" />
          </div>

          <div className="text-center">
            <p className="text-sm tracking-wide text-muted">
              {isConnecting ? "Connecting..." : "Speaking with"}
            </p>
            <h2 className="mt-1 font-serif text-4xl font-light text-foreground">
              {formData.lovedOneName}
            </h2>
          </div>

          {callActive && (
            <p className="font-mono text-2xl tracking-widest text-accent">
              {formatTime(callSeconds)}
            </p>
          )}

          <button
            onClick={endCall}
            className="mt-4 rounded-full bg-red-600/90 px-10 py-3 text-sm font-medium tracking-wide text-white transition-all duration-200 hover:bg-red-500 hover:shadow-[0_0_20px_-5px_rgba(220,38,38,0.5)]"
          >
            End Interview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="animate-fade-in mb-10 text-center">
          <h1 className="font-serif text-4xl font-light tracking-tight text-foreground">
            Set the stage
          </h1>
          <p className="mt-3 text-sm text-muted">
            Tell us a little about your loved one before we begin.
          </p>
        </div>

        <div className="animate-fade-in stagger-2 flex flex-col gap-5 opacity-0">
          <div>
            <label htmlFor="userName" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
              Your name
            </label>
            <input
              id="userName"
              type="text"
              value={formData.userName}
              onChange={(e) =>
                setFormData({ ...formData, userName: e.target.value })
              }
              className="w-full rounded-lg border border-white/10 bg-surface px-4 py-3 text-foreground placeholder:text-muted/50 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/20 transition-colors"
              placeholder="e.g. Sarah"
            />
          </div>

          <div>
            <label htmlFor="lovedOneName" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
              Your loved one&apos;s name
            </label>
            <input
              id="lovedOneName"
              type="text"
              value={formData.lovedOneName}
              onChange={(e) =>
                setFormData({ ...formData, lovedOneName: e.target.value })
              }
              className="w-full rounded-lg border border-white/10 bg-surface px-4 py-3 text-foreground placeholder:text-muted/50 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/20 transition-colors"
              placeholder="e.g. Grandma Rose"
            />
          </div>

          <div>
            <label htmlFor="relationship" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
              Relationship
            </label>
            <select
              id="relationship"
              value={formData.relationship}
              onChange={(e) =>
                setFormData({ ...formData, relationship: e.target.value })
              }
              className="w-full appearance-none rounded-lg border border-white/10 bg-surface px-4 py-3 text-foreground focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/20 transition-colors"
            >
              <option value="" disabled>
                Select relationship
              </option>
              {RELATIONSHIPS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="language" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
              Interview language
            </label>
            <select
              id="language"
              value={formData.language}
              onChange={(e) =>
                setFormData({ ...formData, language: e.target.value })
              }
              className="w-full appearance-none rounded-lg border border-white/10 bg-surface px-4 py-3 text-foreground focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/20 transition-colors"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="origin" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
              Where are they from?{" "}
              <span className="normal-case tracking-normal text-muted/50">(optional)</span>
            </label>
            <input
              id="origin"
              type="text"
              value={formData.origin}
              onChange={(e) =>
                setFormData({ ...formData, origin: e.target.value })
              }
              className="w-full rounded-lg border border-white/10 bg-surface px-4 py-3 text-foreground placeholder:text-muted/50 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/20 transition-colors"
              placeholder="e.g. Havana, Cuba"
            />
          </div>

          <div>
            <label htmlFor="topics" className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
              Topics or memories to explore{" "}
              <span className="normal-case tracking-normal text-muted/50">(optional)</span>
            </label>
            <textarea
              id="topics"
              rows={3}
              value={formData.topics}
              onChange={(e) =>
                setFormData({ ...formData, topics: e.target.value })
              }
              className="w-full resize-none rounded-lg border border-white/10 bg-surface px-4 py-3 text-foreground placeholder:text-muted/50 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/20 transition-colors"
              placeholder="e.g. How they met grandpa, life during the war, their favorite recipes..."
            />
          </div>

          <button
            onClick={startCall}
            disabled={!isFormValid}
            className="mt-3 w-full rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold tracking-wide text-background transition-all duration-200 hover:bg-accent-light hover:shadow-[0_0_30px_-5px_var(--accent)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-accent disabled:hover:shadow-none"
          >
            Begin Interview
          </button>
        </div>
      </div>
    </div>
  );
}
