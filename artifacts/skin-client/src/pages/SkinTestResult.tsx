import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight, CheckCircle2, Star, ShoppingBag, Leaf, Package,
  AlertTriangle, Info,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const PEACH = "#F4A68A";
const OLIVE = "#4A5E3A";

interface RecommendedKit {
  id: number; name: string; description: string; concern: string;
  price: number; originalPrice?: number; imageUrl?: string;
  products?: { id: number; name: string; brand: string; category: string; imageUrl?: string; price: number }[];
}

interface Analysis {
  id: number; skinType: string; concerns: string[];
  recommendations: string[]; score: number; createdAt: string;
  recommendedKit: RecommendedKit | null;
}

// ─── Circular score ───────────────────────────────────────────────────────────
function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = score / 100;
  const label = score >= 80 ? "Excellent" : score >= 65 ? "Good" : score >= 50 ? "Needs Attention" : "Needs Care";
  const color = score >= 80 ? OLIVE : score >= 65 ? "#4CAF50" : score >= 50 ? PEACH : "#E53935";
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-32 h-32">
        <svg className="absolute inset-0" width="128" height="128" viewBox="0 0 128 128">
          <circle cx="64" cy="64" r={r} fill="none" stroke="#EEE" strokeWidth="10" />
          <circle
            cx="64" cy="64" r={r} fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
            strokeLinecap="round"
            transform="rotate(-90 64 64)"
            style={{ transition: "stroke-dashoffset 1.2s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs" style={{ color: "#888" }}>/ 100</span>
        </div>
      </div>
      <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: `${color}22`, color }}>{label}</span>
    </div>
  );
}

// ─── Concern severity chip ────────────────────────────────────────────────────
const SEVERITY_MAP: Record<string, { emoji: string; color: string; bg: string; level: string }> = {
  acne:             { emoji: "😤", color: "#C62828", bg: "#FFEBEE", level: "High" },
  hyperpigmentation:{ emoji: "🌑", color: "#E65100", bg: "#FFF3E0", level: "Medium" },
  dullness:         { emoji: "✨", color: "#2E7D32", bg: "#E8F5E9", level: "Low" },
  "anti-aging":     { emoji: "🕐", color: "#E65100", bg: "#FFF3E0", level: "Medium" },
  "dark-circles":   { emoji: "👁️", color: "#2E7D32", bg: "#E8F5E9", level: "Low" },
  "large-pores":    { emoji: "🔵", color: "#2E7D32", bg: "#E8F5E9", level: "Low" },
  "general care":   { emoji: "🌿", color: "#2E7D32", bg: "#E8F5E9", level: "Low" },
};

function ConcernChip({ concern }: { concern: string }) {
  const meta = SEVERITY_MAP[concern] ?? { emoji: "🔸", color: "#888", bg: "#F5F5F5", level: "Low" };
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: meta.bg }}>
      <span className="text-2xl">{meta.emoji}</span>
      <div className="flex-1">
        <p className="font-semibold text-sm capitalize" style={{ color: "#1C1C1C" }}>{concern}</p>
      </div>
      <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: `${meta.color}22`, color: meta.color }}>
        {meta.level}
      </span>
    </div>
  );
}

// ─── Root causes ──────────────────────────────────────────────────────────────
function getRootCauses(analysis: Analysis): { title: string; causes: string[] }[] {
  const ans = JSON.parse(localStorage.getItem("skinTestAnswers") ?? "{}");
  const result: { title: string; causes: string[] }[] = [];
  const primary = analysis.concerns[0] ?? "acne";
  const causes: string[] = [];
  if (ans.stress === "high" || ans.stress === "very-high") causes.push("High stress levels detected");
  if (ans.diet === "dairy") causes.push("Dairy-heavy diet");
  if (ans.sleep === "less-6") causes.push("Insufficient sleep (< 6 hrs)");
  if (ans.digestion === "bloating" || ans.digestion === "irregular") causes.push("Gut health issues");
  if (ans.sunscreen === "never") causes.push("No sunscreen usage");
  if (ans.sunExposure === "high") causes.push("High daily sun exposure");
  if (ans.hormones === "yes") causes.push("Hormonal imbalance detected");
  if (causes.length === 0) causes.push("Genetic predisposition", "Environmental factors");
  result.push({ title: `Your ${primary} may be linked to:`, causes });
  return result;
}

// ─── Routine steps ────────────────────────────────────────────────────────────
const ROUTINES: Record<string, { morning: string[]; night: string[] }> = {
  oily:        { morning: ["Gentle foaming cleanser", "Niacinamide 10% serum", "Light oil-free moisturiser + SPF 50"], night: ["Salicylic acid cleanser", "BHA exfoliant (2-3x/week)", "Non-comedogenic moisturiser"] },
  dry:         { morning: ["Creamy hydrating cleanser", "Hyaluronic acid serum", "Rich moisturiser + SPF 50"], night: ["Gentle cleansing balm", "Retinol 0.1% (3x/week)", "Heavy-duty night cream"] },
  combination: { morning: ["Balanced gel cleanser", "Vitamin C serum", "Lightweight moisturiser + SPF 50"], night: ["Micellar water + gentle cleanser", "Niacinamide for T-zone", "Gel moisturiser"] },
  sensitive:   { morning: ["Fragrance-free micellar water", "Ceramide serum", "Barrier repair cream + SPF 50"], night: ["Ultra-gentle cleansing milk", "Calming centella serum", "Barrier repair cream"] },
};

function RoutineSection({ skinType }: { skinType: string }) {
  const routine = ROUTINES[skinType] ?? ROUTINES.combination;
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      {[{ title: "Morning Routine ☀️", steps: routine.morning }, { title: "Night Routine 🌙", steps: routine.night }].map(r => (
        <div key={r.title} className="rounded-2xl p-4 border space-y-3" style={{ borderColor: "#E8EDE8", background: "#FAFAF8" }}>
          <p className="font-semibold text-sm" style={{ color: "#1C1C1C" }}>{r.title}</p>
          <div className="space-y-2">
            {r.steps.map((s, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5 text-white" style={{ background: i === 0 ? PEACH : i === 1 ? OLIVE : "#888" }}>
                  {i + 1}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "#555" }}>{s}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Doctor note ──────────────────────────────────────────────────────────────
const DOCTORS = [
  { name: "Dr. Ananya Sharma", title: "Dermatologist & Co-founder", initials: "AS" },
  { name: "Dr. Vikram Patel", title: "Senior Dermatologist", initials: "VP" },
  { name: "Dr. Priyanka Joshi", title: "Ayurvedic Skin Specialist", initials: "PJ" },
];

function DoctorNote({ analysis }: { analysis: Analysis }) {
  const doc = DOCTORS[analysis.id % DOCTORS.length];
  const skinTypeLabels: Record<string, string> = { oily: "oily", dry: "dry", combination: "combination", sensitive: "sensitive" };
  const note = `Based on your skin profile, you have ${skinTypeLabels[analysis.skinType] ?? analysis.skinType} skin with ${
    analysis.concerns.slice(0, 2).join(" and ")
  } as primary concerns. I recommend starting with the core routine first and introducing active ingredients gradually. Consistency is more important than products — stick to your routine for at least 4-6 weeks before evaluating results. Your gut health and stress levels also need attention for lasting skin improvement.`;
  return (
    <div className="rounded-2xl border p-5 space-y-4" style={{ borderColor: "#D4E4CF", background: "#F0F5EE" }}>
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0" style={{ background: OLIVE }}>
          {doc.initials}
        </div>
        <div>
          <p className="font-semibold text-sm" style={{ color: "#1C1C1C" }}>{doc.name}</p>
          <p className="text-xs" style={{ color: "#888" }}>{doc.title}</p>
        </div>
        <div className="ml-auto">
          <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3" style={{ fill: PEACH, color: PEACH }} />)}</div>
        </div>
      </div>
      <p className="text-sm leading-relaxed italic" style={{ color: "#444" }}>"{note}"</p>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function SkinTestResult() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("dermaCare_token");
    if (!token) { setError("Please log in to view your results."); setLoading(false); return; }
    fetch("/api/quiz/analysis", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then((d: any) => {
        if (d.error) throw new Error(d.error);
        setAnalysis(d as Analysis);
      })
      .catch(e => setError(e.message ?? "Could not load your results."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#FAFAF8" }}>
        <div className="max-w-lg w-full px-5 space-y-4">
          <Skeleton className="h-8 w-64 mx-auto" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-5 px-5" style={{ background: "#FAFAF8" }}>
        <AlertTriangle className="h-10 w-10" style={{ color: PEACH }} />
        <p className="text-base font-medium text-center" style={{ color: "#1C1C1C" }}>{error || "No analysis found."}</p>
        <Link to="/skin-test">
          <button className="px-6 py-3 rounded-xl font-semibold text-white" style={{ background: PEACH }}>
            Retake Skin Test
          </button>
        </Link>
      </div>
    );
  }

  const rootCauses = getRootCauses(analysis);
  const savings = analysis.recommendedKit?.originalPrice
    ? Math.round(analysis.recommendedKit.originalPrice - analysis.recommendedKit.price)
    : null;

  return (
    <div className="min-h-screen" style={{ background: "#FAFAF8" }}>
      {/* Sticky header */}
      <header className="sticky top-0 z-20 bg-white border-b px-5 py-3" style={{ borderColor: "#EEE" }}>
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 font-serif text-lg font-bold" style={{ color: OLIVE }}>
            <Leaf className="h-4 w-4" style={{ color: PEACH }} />
            DermaCare
          </div>
          <Link to="/skin-test">
            <button className="text-xs font-medium px-3 py-1.5 rounded-lg border" style={{ borderColor: "#DDD", color: "#666" }}>
              Retake test
            </button>
          </Link>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-5 py-8 space-y-8">
        {/* ── Top: celebration + skin type + score ── */}
        <div className="text-center space-y-4">
          <div>
            <h1 className="font-serif text-2xl md:text-3xl font-normal" style={{ color: "#1C1C1C" }}>
              Your Skin Analysis is Ready! 🎉
            </h1>
            <p className="text-sm mt-1" style={{ color: "#888" }}>Here's what we found about your skin</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <span
              className="inline-block px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider"
              style={{ background: `${OLIVE}18`, color: OLIVE }}
            >
              {analysis.skinType} Skin
            </span>
            <ScoreRing score={analysis.score} />
          </div>
        </div>

        {/* ── Detected issues ── */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-normal" style={{ color: "#1C1C1C" }}>Detected Issues</h2>
          <div className="space-y-2">
            {analysis.concerns.map(c => <ConcernChip key={c} concern={c} />)}
          </div>
        </section>

        {/* ── Root causes ── */}
        {rootCauses.map(rc => (
          <section key={rc.title} className="rounded-2xl border p-5 space-y-3" style={{ borderColor: "#FFE0CC", background: "#FFF8F4" }}>
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 flex-shrink-0" style={{ color: PEACH }} />
              <p className="font-semibold text-sm" style={{ color: "#1C1C1C" }}>{rc.title}</p>
            </div>
            <ul className="space-y-1.5">
              {rc.causes.map(c => (
                <li key={c} className="flex items-center gap-2 text-sm" style={{ color: "#555" }}>
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: PEACH }} />
                  {c}
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* ── Recommended kit ── */}
        {analysis.recommendedKit && (
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-normal" style={{ color: "#1C1C1C" }}>Your Recommended Kit</h2>
            <div
              className="rounded-2xl border-2 overflow-hidden"
              style={{ borderColor: OLIVE }}
            >
              <div className="px-5 pt-4 pb-3 flex items-center gap-2" style={{ background: `${OLIVE}12` }}>
                <Package className="h-4 w-4 flex-shrink-0" style={{ color: OLIVE }} />
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: OLIVE }}>
                  Personalised Kit · {analysis.recommendedKit.concern}
                </span>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <h3 className="font-serif text-lg font-normal" style={{ color: "#1C1C1C" }}>{analysis.recommendedKit.name}</h3>
                  <p className="text-sm mt-1 leading-relaxed" style={{ color: "#777" }}>{analysis.recommendedKit.description}</p>
                </div>

                {/* Doctor badge */}
                <div className="flex items-center gap-2 text-xs font-medium" style={{ color: OLIVE }}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Recommended by Dr. Ananya Sharma, Dermatologist
                </div>

                {/* Products */}
                {analysis.recommendedKit.products && analysis.recommendedKit.products.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#888" }}>Products included</p>
                    <div className="space-y-2">
                      {analysis.recommendedKit.products.map(p => (
                        <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: "#F5F5F3" }}>
                          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0" style={{ background: "#EEE" }}>
                            🧴
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold truncate" style={{ color: "#1C1C1C" }}>{p.name}</p>
                            <p className="text-[10px]" style={{ color: "#888" }}>{p.brand} · {p.category}</p>
                          </div>
                          <span className="text-xs font-bold flex-shrink-0" style={{ color: OLIVE }}>₹{p.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Price + CTA */}
                <div className="flex items-center justify-between pt-1">
                  <div className="space-y-0.5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold" style={{ color: "#1C1C1C" }}>₹{analysis.recommendedKit.price}</span>
                      {analysis.recommendedKit.originalPrice && (
                        <span className="text-sm line-through" style={{ color: "#BBB" }}>₹{analysis.recommendedKit.originalPrice}</span>
                      )}
                    </div>
                    {savings && (
                      <p className="text-xs font-semibold" style={{ color: "#4CAF50" }}>You save ₹{savings}!</p>
                    )}
                  </div>
                  <Link to="/cart">
                    <button
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 text-white"
                      style={{ background: OLIVE }}
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Get My Kit
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Routine ── */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-normal" style={{ color: "#1C1C1C" }}>Your Skincare Routine</h2>
          <RoutineSection skinType={analysis.skinType} />
        </section>

        {/* ── Doctor note ── */}
        <section className="space-y-3">
          <h2 className="font-serif text-xl font-normal" style={{ color: "#1C1C1C" }}>Doctor's Note</h2>
          <DoctorNote analysis={analysis} />
        </section>

        {/* ── Bottom CTA ── */}
        <div
          className="rounded-2xl p-6 text-center space-y-4"
          style={{ background: OLIVE }}
        >
          <div>
            <h3 className="font-serif text-xl font-normal text-white">Get Your Personalised Kit</h3>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-2">
              <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#B8CFAA" }}>
                <CheckCircle2 className="h-3.5 w-3.5" /> Free skin coach included
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#B8CFAA" }}>
                <CheckCircle2 className="h-3.5 w-3.5" /> 30-day money back guarantee
              </span>
            </div>
          </div>
          <Link to="/shop">
            <button
              className="flex items-center gap-2 mx-auto px-7 py-3 rounded-xl font-semibold text-sm shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
              style={{ background: PEACH, color: "#fff" }}
            >
              Shop Your Routine <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
