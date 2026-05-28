import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, CheckCircle2, Leaf } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

// ─── Brand ────────────────────────────────────────────────────────────────────
const PEACH = "#F4A68A";
const OLIVE = "#4A5E3A";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const TOTAL_STEPS = 8; // 0=welcome, 1-7=questions, 8=loading

function ProgressBar({ step }: { step: number }) {
  const pct = step === 0 ? 0 : Math.round(((step) / 7) * 100);
  return (
    <div className="w-full h-1.5 rounded-full" style={{ background: "#EEE" }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: PEACH }}
      />
    </div>
  );
}

function OptionCard({
  emoji, label, sublabel, selected, onClick, multi,
}: {
  emoji?: string; label: string; sublabel?: string;
  selected: boolean; onClick: () => void; multi?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl border-2 p-4 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
      style={{
        borderColor: selected ? PEACH : "#E0E0E0",
        background: selected ? "#FEF0EB" : "#fff",
        outline: "none",
      }}
    >
      <div className="flex items-center gap-3">
        {emoji && <span className="text-2xl leading-none flex-shrink-0">{emoji}</span>}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm" style={{ color: selected ? "#C05F3C" : "#1C1C1C" }}>{label}</p>
          {sublabel && <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "#888" }}>{sublabel}</p>}
        </div>
        <div
          className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors"
          style={{
            borderColor: selected ? PEACH : "#CCC",
            background: selected ? PEACH : "transparent",
            borderRadius: multi ? "4px" : "50%",
          }}
        >
          {selected && <CheckCircle2 className="h-3.5 w-3.5 text-white" />}
        </div>
      </div>
    </button>
  );
}

function SubQuestion({
  title, options, value, onChange, multi,
}: {
  title: string;
  options: { emoji?: string; label: string; value: string }[];
  value: string | string[];
  onChange: (v: string) => void;
  multi?: boolean;
}) {
  return (
    <div className="space-y-2">
      <p className="font-semibold text-sm" style={{ color: "#1C1C1C" }}>{title}</p>
      <div className="space-y-2">
        {options.map(o => {
          const sel = multi ? (value as string[]).includes(o.value) : value === o.value;
          return (
            <OptionCard
              key={o.value}
              emoji={o.emoji}
              label={o.label}
              selected={sel}
              multi={multi}
              onClick={() => onChange(o.value)}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Step components ──────────────────────────────────────────────────────────
function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-col items-center text-center space-y-6 py-4">
      <div className="text-7xl">🧴</div>
      <div className="space-y-2">
        <h1 className="font-serif text-3xl font-normal" style={{ color: "#1C1C1C" }}>
          Find Your Perfect Skin Routine
        </h1>
        <p className="text-base leading-relaxed" style={{ color: "#666" }}>
          Answer 8 quick questions and get your personalised skincare kit recommended by dermatologists.
        </p>
      </div>
      <div className="w-full max-w-xs space-y-2.5 text-left">
        {["Takes only 2 minutes", "100% Free", "Personalised for Indian skin"].map(t => (
          <div key={t} className="flex items-center gap-2.5 text-sm font-medium" style={{ color: "#4CAF50" }}>
            <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
            {t}
          </div>
        ))}
      </div>
      <button
        onClick={onNext}
        className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-base font-semibold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
        style={{ background: PEACH, color: "#fff" }}
      >
        Start Skin Test <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

function BasicInfoStep({ answers, setField }: { answers: Answers; setField: (k: string, v: unknown) => void }) {
  const ages = ["18–25", "26–35", "36–45", "45+"];
  const genders = ["Female", "Male", "Other"];
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="font-semibold text-sm" style={{ color: "#1C1C1C" }}>Age group</p>
        <div className="grid grid-cols-2 gap-2">
          {ages.map(a => (
            <button
              key={a}
              onClick={() => setField("ageGroup", a)}
              className="py-3 rounded-xl border-2 text-sm font-semibold transition-all"
              style={{
                borderColor: answers.ageGroup === a ? PEACH : "#E0E0E0",
                background: answers.ageGroup === a ? "#FEF0EB" : "#fff",
                color: answers.ageGroup === a ? "#C05F3C" : "#1C1C1C",
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <p className="font-semibold text-sm" style={{ color: "#1C1C1C" }}>Gender</p>
        <div className="grid grid-cols-3 gap-2">
          {genders.map(g => (
            <button
              key={g}
              onClick={() => setField("gender", g)}
              className="py-3 rounded-xl border-2 text-sm font-semibold transition-all"
              style={{
                borderColor: answers.gender === g ? PEACH : "#E0E0E0",
                background: answers.gender === g ? "#FEF0EB" : "#fff",
                color: answers.gender === g ? "#C05F3C" : "#1C1C1C",
              }}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SkinTypeStep({ answers, setField }: { answers: Answers; setField: (k: string, v: unknown) => void }) {
  const types = [
    { value: "oily", emoji: "🫧", label: "Oily", sub: "Shiny & greasy, large pores, frequent breakouts" },
    { value: "dry", emoji: "🏜️", label: "Dry", sub: "Tight, flaky, rough patches, feels uncomfortable" },
    { value: "combination", emoji: "🌗", label: "Combination", sub: "Oily T-zone (forehead, nose, chin) but dry cheeks" },
    { value: "sensitive", emoji: "🌸", label: "Sensitive", sub: "Easily irritated, redness, reacts to new products" },
  ];
  return (
    <div className="space-y-3">
      {types.map(t => (
        <OptionCard
          key={t.value}
          emoji={t.emoji}
          label={t.label}
          sublabel={t.sub}
          selected={answers.skinType === t.value}
          onClick={() => setField("skinType", t.value)}
        />
      ))}
    </div>
  );
}

function ConcernsStep({ answers, setField }: { answers: Answers; setField: (k: string, v: unknown) => void }) {
  const concerns = [
    { value: "acne", emoji: "😤", label: "Acne & Pimples", sub: "Frequent breakouts, blackheads" },
    { value: "hyperpigmentation", emoji: "🌑", label: "Dark Spots", sub: "Pigmentation, uneven skin tone" },
    { value: "dullness", emoji: "✨", label: "Dullness", sub: "Lack of glow, tired looking skin" },
    { value: "anti-aging", emoji: "🕐", label: "Fine Lines", sub: "Early signs of aging, wrinkles" },
    { value: "dark-circles", emoji: "👁️", label: "Dark Circles", sub: "Under eye darkness, puffiness" },
    { value: "large-pores", emoji: "🔵", label: "Large Pores", sub: "Visibly enlarged pores" },
  ];
  const toggle = (v: string) => {
    const cur = answers.concerns ?? [];
    setField("concerns", cur.includes(v) ? cur.filter((c: string) => c !== v) : [...cur, v]);
  };
  return (
    <div className="space-y-2.5">
      <p className="text-xs text-center font-medium mb-1" style={{ color: "#888" }}>Select all that apply</p>
      {concerns.map(c => (
        <OptionCard
          key={c.value}
          emoji={c.emoji}
          label={c.label}
          sublabel={c.sub}
          selected={(answers.concerns ?? []).includes(c.value)}
          multi
          onClick={() => toggle(c.value)}
        />
      ))}
    </div>
  );
}

function LifestyleStep({ answers, setField }: { answers: Answers; setField: (k: string, v: unknown) => void }) {
  return (
    <div className="space-y-6">
      <SubQuestion
        title="Sleep per night"
        value={answers.sleep ?? ""}
        onChange={v => setField("sleep", v)}
        options={[
          { emoji: "😴", label: "Less than 6 hrs", value: "less-6" },
          { emoji: "😊", label: "6–8 hours", value: "6-8" },
          { emoji: "🌟", label: "8+ hours", value: "8plus" },
        ]}
      />
      <SubQuestion
        title="Daily water intake"
        value={answers.water ?? ""}
        onChange={v => setField("water", v)}
        options={[
          { emoji: "💧", label: "Less than 4 glasses", value: "less-4" },
          { emoji: "💧💧", label: "4–8 glasses", value: "4-8" },
          { emoji: "💧💧💧", label: "8+ glasses", value: "8plus" },
        ]}
      />
      <SubQuestion
        title="Diet type"
        value={answers.diet ?? ""}
        onChange={v => setField("diet", v)}
        options={[
          { emoji: "🥛", label: "High dairy (milk, cheese, paneer)", value: "dairy" },
          { emoji: "🍭", label: "High sugar (sweets, sodas)", value: "sugar" },
          { emoji: "🥗", label: "Balanced diet", value: "balanced" },
          { emoji: "🥦", label: "Vegan / Plant based", value: "vegan" },
        ]}
      />
    </div>
  );
}

function HealthStep({ answers, setField }: { answers: Answers; setField: (k: string, v: unknown) => void }) {
  return (
    <div className="space-y-6">
      <SubQuestion
        title="Stress level"
        value={answers.stress ?? ""}
        onChange={v => setField("stress", v)}
        options={[
          { emoji: "😌", label: "Low – rarely stressed", value: "low" },
          { emoji: "😐", label: "Medium – sometimes stressed", value: "medium" },
          { emoji: "😰", label: "High – often stressed", value: "high" },
          { emoji: "🤯", label: "Very High – always stressed", value: "very-high" },
        ]}
      />
      <SubQuestion
        title="Digestion"
        value={answers.digestion ?? ""}
        onChange={v => setField("digestion", v)}
        options={[
          { emoji: "✅", label: "Good – no issues", value: "good" },
          { emoji: "😤", label: "Bloating & gas", value: "bloating" },
          { emoji: "😣", label: "Constipation", value: "constipation" },
          { emoji: "🔄", label: "Irregular", value: "irregular" },
        ]}
      />
      <SubQuestion
        title="Hormonal issues"
        value={answers.hormones ?? ""}
        onChange={v => setField("hormones", v)}
        options={[
          { emoji: "❌", label: "No issues", value: "none" },
          { emoji: "⚠️", label: "Yes (PCOS / thyroid / hormonal acne)", value: "yes" },
          { emoji: "❓", label: "Not sure", value: "unsure" },
        ]}
      />
    </div>
  );
}

function RoutineStep({ answers, setField }: { answers: Answers; setField: (k: string, v: unknown) => void }) {
  return (
    <div className="space-y-6">
      <SubQuestion
        title="Morning routine"
        value={answers.morningRoutine ?? ""}
        onChange={v => setField("morningRoutine", v)}
        options={[
          { emoji: "❌", label: "None – just water", value: "none" },
          { emoji: "🧴", label: "Basic (face wash only)", value: "basic" },
          { emoji: "✨", label: "Full routine (cleanser, toner, moisturiser, SPF)", value: "full" },
        ]}
      />
      <SubQuestion
        title="Sunscreen usage"
        value={answers.sunscreen ?? ""}
        onChange={v => setField("sunscreen", v)}
        options={[
          { emoji: "☀️", label: "Daily – never skip", value: "daily" },
          { emoji: "🌤️", label: "Sometimes – when going out", value: "sometimes" },
          { emoji: "❌", label: "Never use it", value: "never" },
        ]}
      />
      <SubQuestion
        title="Current products experience"
        value={answers.currentProducts ?? ""}
        onChange={v => setField("currentProducts", v)}
        options={[
          { emoji: "✅", label: "Happy with current products", value: "happy" },
          { emoji: "⚠️", label: "Some products cause breakouts", value: "breakouts" },
          { emoji: "❓", label: "Not using any products currently", value: "none" },
        ]}
      />
    </div>
  );
}

function EnvironmentStep({ answers, setField }: { answers: Answers; setField: (k: string, v: unknown) => void }) {
  return (
    <div className="space-y-6">
      <SubQuestion
        title="City type"
        value={answers.cityType ?? ""}
        onChange={v => setField("cityType", v)}
        options={[
          { emoji: "🏙️", label: "Metro city (Mumbai/Delhi/Bangalore etc.)", value: "metro" },
          { emoji: "🌆", label: "Tier 2 city", value: "tier2" },
          { emoji: "🌿", label: "Small town / Rural area", value: "rural" },
        ]}
      />
      <SubQuestion
        title="Daily sun exposure"
        value={answers.sunExposure ?? ""}
        onChange={v => setField("sunExposure", v)}
        options={[
          { emoji: "🌑", label: "Minimal (indoors mostly)", value: "minimal" },
          { emoji: "🌤️", label: "Moderate (1–3 hrs outside)", value: "moderate" },
          { emoji: "☀️", label: "High (3+ hrs in sun)", value: "high" },
        ]}
      />
      <SubQuestion
        title="Skin feels different in"
        value={answers.seasonal ?? ""}
        onChange={v => setField("seasonal", v)}
        options={[
          { emoji: "❄️", label: "Winter (dry/flaky)", value: "winter" },
          { emoji: "🌧️", label: "Monsoon (oily/breakouts)", value: "monsoon" },
          { emoji: "☀️", label: "Summer (very oily)", value: "summer" },
          { emoji: "🔄", label: "Same throughout year", value: "same" },
        ]}
      />
    </div>
  );
}

function LoadingStep() {
  const steps = [
    "Analysing skin type...",
    "Checking lifestyle factors...",
    "Evaluating internal health...",
    "Preparing your kit...",
  ];
  const [done, setDone] = useState(0);
  useEffect(() => {
    const timers = steps.map((_, i) =>
      setTimeout(() => setDone(i + 1), (i + 1) * 650)
    );
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <div className="flex flex-col items-center text-center space-y-8 py-6">
      <div className="relative w-24 h-24">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(${PEACH} ${(done / steps.length) * 360}deg, #EEE 0deg)`,
            animation: "spin-slow 2s linear infinite",
          }}
        />
        <div
          className="absolute inset-2 rounded-full flex items-center justify-center text-3xl"
          style={{ background: "#fff" }}
        >
          🧬
        </div>
        <style>{`@keyframes spin-slow { to { transform: rotate(360deg); } }`}</style>
      </div>
      <div>
        <h2 className="font-serif text-2xl font-normal mb-2" style={{ color: "#1C1C1C" }}>
          Analysing Your Skin Profile
        </h2>
        <p className="text-sm" style={{ color: "#888" }}>Our dermatologists are reviewing your results</p>
      </div>
      <div className="w-full max-w-xs space-y-3 text-left">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-3 text-sm transition-all duration-300">
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
              style={{
                background: done > i ? OLIVE : i === done ? "#FFF3E0" : "#F5F5F5",
                border: `2px solid ${done > i ? OLIVE : i === done ? PEACH : "#DDD"}`,
              }}
            >
              {done > i
                ? <CheckCircle2 className="h-3 w-3 text-white" />
                : i === done
                ? <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: PEACH }} />
                : null}
            </div>
            <span style={{ color: done > i ? OLIVE : "#AAA", fontWeight: done > i ? 500 : 400 }}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Step config ──────────────────────────────────────────────────────────────
interface Answers {
  ageGroup?: string; gender?: string; skinType?: string;
  concerns?: string[]; sleep?: string; water?: string; diet?: string;
  stress?: string; digestion?: string; hormones?: string;
  morningRoutine?: string; sunscreen?: string; currentProducts?: string;
  cityType?: string; sunExposure?: string; seasonal?: string;
}

const STEPS = [
  { label: null },
  { label: "Tell us about yourself" },
  { label: "What's your skin type?", sublabel: "Choose the one that best describes your skin by afternoon" },
  { label: "What are your main skin concerns?", sublabel: "Select all that apply" },
  { label: "Tell us about your lifestyle" },
  { label: "How is your internal health?", sublabel: "Skin health is deeply connected to gut & hormonal health" },
  { label: "What's your current skin routine?" },
  { label: "Where do you live & work mostly?" },
  { label: null },
];

// ─── Main component ───────────────────────────────────────────────────────────
export default function SkinTest() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"fwd" | "back">("fwd");
  const [animating, setAnimating] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const setField = (k: string, v: unknown) => {
    setAnswers(a => ({ ...a, [k]: v }));
    setError("");
  };

  // Slide animation
  const go = (newStep: number, dir: "fwd" | "back") => {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setStep(newStep);
      setAnimating(false);
    }, 220);
  };

  const validate = (): boolean => {
    if (step === 1 && !answers.ageGroup) { setError("Please select your age group"); return false; }
    if (step === 1 && !answers.gender) { setError("Please select your gender"); return false; }
    if (step === 2 && !answers.skinType) { setError("Please select your skin type"); return false; }
    if (step === 3 && (!answers.concerns || answers.concerns.length === 0)) { setError("Please select at least one concern"); return false; }
    return true;
  };

  const handleNext = async () => {
    if (!validate()) return;
    if (step === 7) {
      // submit
      if (!user) {
        localStorage.setItem("skinTestAnswers", JSON.stringify(answers));
        setLocation("/login?redirect=/skin-test/result");
        return;
      }
      localStorage.setItem("skinTestAnswers", JSON.stringify(answers));
      go(8, "fwd");
      // Trigger submission from result page
      return;
    }
    go(step + 1, "fwd");
  };

  // On loading screen, auto-submit + redirect
  useEffect(() => {
    if (step !== 8 || submitted) return;
    setSubmitted(true);
    const skinTypeMap: Record<string, string> = {
      oily: "oily and shiny", dry: "tight and dry", combination: "combination T-zone oily",
      sensitive: "sensitive with redness",
    };
    const skinTypeAnswer = skinTypeMap[answers.skinType ?? ""] ?? "combination";
    const concernsAnswer = (answers.concerns ?? ["general care"]).join(", ");
    const apiAnswers = [
      { questionId: 1, answer: skinTypeAnswer },
      { questionId: 2, answer: concernsAnswer },
    ];
    const token = localStorage.getItem("dermaCare_token");
    fetch("/api/quiz/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ answers: apiAnswers }),
    })
      .catch(() => {})
      .finally(() => {
        setTimeout(() => setLocation("/skin-test/result"), 1500);
      });
  }, [step, submitted]);

  const stepInfo = STEPS[step];
  const translateOut = animating ? (direction === "fwd" ? "-translate-x-8 opacity-0" : "translate-x-8 opacity-0") : "translate-x-0 opacity-100";

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#FAFAF8" }}>
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white border-b px-5 py-3" style={{ borderColor: "#EEE" }}>
        <div className="max-w-lg mx-auto space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-serif text-lg font-bold" style={{ color: OLIVE }}>
              <Leaf className="h-4 w-4" style={{ color: PEACH }} />
              DermaCare
            </div>
            {step > 0 && step < 8 && (
              <span className="text-xs font-medium" style={{ color: "#888" }}>Step {step} of 7</span>
            )}
          </div>
          {step > 0 && step < 8 && <ProgressBar step={step} />}
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex flex-col max-w-lg mx-auto w-full px-5 py-8">
        {/* Step heading */}
        {stepInfo?.label && (
          <div className="mb-6">
            <h2 className="font-serif text-2xl font-normal" style={{ color: "#1C1C1C" }}>{stepInfo.label}</h2>
            {stepInfo.sublabel && <p className="text-sm mt-1" style={{ color: "#888" }}>{stepInfo.sublabel}</p>}
          </div>
        )}

        {/* Animated content */}
        <div
          ref={containerRef}
          className={`flex-1 transition-all duration-200 ${translateOut}`}
        >
          {step === 0 && <WelcomeStep onNext={() => go(1, "fwd")} />}
          {step === 1 && <BasicInfoStep answers={answers} setField={setField} />}
          {step === 2 && <SkinTypeStep answers={answers} setField={setField} />}
          {step === 3 && <ConcernsStep answers={answers} setField={setField} />}
          {step === 4 && <LifestyleStep answers={answers} setField={setField} />}
          {step === 5 && <HealthStep answers={answers} setField={setField} />}
          {step === 6 && <RoutineStep answers={answers} setField={setField} />}
          {step === 7 && <EnvironmentStep answers={answers} setField={setField} />}
          {step === 8 && <LoadingStep />}
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm font-medium text-center mt-4" style={{ color: "#E53935" }}>{error}</p>
        )}

        {/* Nav buttons */}
        {step > 0 && step < 8 && (
          <div className="flex gap-3 mt-8">
            <button
              onClick={() => go(step - 1, "back")}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 text-sm font-semibold transition-all hover:bg-gray-50"
              style={{ borderColor: "#DDD", color: "#555" }}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              onClick={handleNext}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
              style={{ background: PEACH, color: "#fff" }}
            >
              {step === 7 ? "Get My Results →" : "Continue"} {step < 7 && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
