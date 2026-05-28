import { Link } from "wouter";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, Leaf, ShoppingCart, Menu, X, Star, CheckCircle2,
  FlaskConical, Sprout, Salad, Instagram, Youtube, Facebook,
  MessageCircle, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Brand palette ───────────────────────────────────────────────────────────
const PEACH = "#F4A68A";
const OLIVE = "#4A5E3A";
const CREAM = "#FAFAF8";
const CHARCOAL = "#1C1C1C";

// ─── Scroll-fade hook ─────────────────────────────────────────────────────────
function useFadeIn() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.style.opacity = "1"; el.style.transform = "translateY(0)"; obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useFadeIn();
  return (
    <div
      ref={ref}
      className={className}
      style={{ opacity: 0, transform: "translateY(28px)", transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms` }}
    >
      {children}
    </div>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface Product {
  id: number; name: string; brand: string; category: string;
  price: number; originalPrice?: number; imageUrl?: string;
  concerns: string[]; rating: number; reviewCount: number;
}
interface Kit {
  id: number; name: string; description: string; concern: string;
  price: number; originalPrice?: number; imageUrl?: string; productCount?: number;
}

// ─── Navbar ───────────────────────────────────────────────────────────────────
function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const links = [
    { label: "Take Skin Test", to: "/register" },
    { label: "Products", to: "/shop" },
    { label: "Kits", to: "/shop" },
    { label: "Science", to: "/register" },
    { label: "Stories", to: "/register" },
  ];

  return (
    <header
      className="sticky top-0 z-50 w-full transition-shadow duration-200"
      style={{ background: "#fff", boxShadow: scrolled ? "0 2px 16px rgba(0,0,0,0.07)" : "0 1px 0 #E8EDE8" }}
    >
      <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-serif text-xl font-bold" style={{ color: OLIVE }}>
          <Leaf className="h-5 w-5" style={{ color: PEACH }} />
          DermaCare
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <Link key={l.label} to={l.to}>
              <button className="px-3.5 py-2 text-sm font-medium rounded-lg transition-colors hover:bg-gray-50" style={{ color: CHARCOAL }}>
                {l.label}
              </button>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/register">
            <button className="hidden md:flex items-center gap-1 p-2 rounded-lg hover:bg-gray-50 transition-colors" style={{ color: CHARCOAL }}>
              <ShoppingCart className="h-5 w-5" />
            </button>
          </Link>
          <Link to="/login">
            <Button variant="outline" size="sm" className="hidden md:inline-flex">Sign in</Button>
          </Link>
          <Link to="/register">
            <Button size="sm" className="hidden md:inline-flex" style={{ background: PEACH, border: "none", color: "#fff" }}>
              Get started
            </Button>
          </Link>
          <button className="md:hidden p-2" onClick={() => setOpen(v => !v)} style={{ color: CHARCOAL }}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t px-5 py-3 space-y-1 bg-white" style={{ borderColor: "#E8EDE8" }}>
          {links.map(l => (
            <Link key={l.label} to={l.to} onClick={() => setOpen(false)}>
              <div className="py-2.5 text-sm font-medium" style={{ color: CHARCOAL }}>{l.label}</div>
            </Link>
          ))}
          <div className="pt-2 flex gap-2">
            <Link to="/login" onClick={() => setOpen(false)}>
              <Button variant="outline" size="sm" className="flex-1">Sign in</Button>
            </Link>
            <Link to="/register" onClick={() => setOpen(false)}>
              <Button size="sm" className="flex-1" style={{ background: PEACH, border: "none", color: "#fff" }}>Get started</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

// ─── Trust bar ────────────────────────────────────────────────────────────────
const TRUST_ITEMS = [
  "✓ 10,000+ Happy Customers", "✓ Dermatologist Approved",
  "✓ 4.7★ Average Rating", "✓ Free Skin Coach",
  "✓ 30-Day Money Back", "✓ Made in India 🇮🇳",
];

function TrustBar() {
  const items = [...TRUST_ITEMS, ...TRUST_ITEMS];
  return (
    <div className="overflow-hidden border-y py-3" style={{ background: "#F0F5EE", borderColor: "#D4E4CF" }}>
      <style>{`
        @keyframes trust-scroll { 0% { transform: translateX(0) } 100% { transform: translateX(-50%) } }
        .trust-track { display: flex; width: max-content; animation: trust-scroll 28s linear infinite; }
        .trust-track:hover { animation-play-state: paused; }
      `}</style>
      <div className="trust-track">
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-2 px-7 text-sm font-medium whitespace-nowrap" style={{ color: OLIVE }}>
            {item}
            <span className="opacity-30 ml-2">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section style={{ background: `linear-gradient(135deg, #FEF3EE 0%, ${CREAM} 50%, #EEF4EC 100%)` }}>
      <div className="max-w-7xl mx-auto px-5 py-16 md:py-24 flex flex-col md:flex-row items-center gap-12 md:gap-8">
        <div className="flex-1 text-center md:text-left space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide uppercase" style={{ background: "#FDE8DF", color: "#C05F3C" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            India's #1 Personalised Skincare
          </div>
          <h1 className="font-serif font-normal leading-tight" style={{ fontSize: "clamp(2.4rem, 6vw, 4rem)", color: CHARCOAL }}>
            Clear Skin Starts<br />
            <span style={{ color: OLIVE, fontStyle: "italic" }}>From Within</span>
          </h1>
          <p className="text-base md:text-lg leading-relaxed max-w-xl" style={{ color: "#555" }}>
            India's first personalised skincare combining <strong>Dermatology, Ayurveda &amp; Nutrition</strong>.
            Get your custom skin kit in 2 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
            <Link to="/register">
              <button
                className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-semibold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
                style={{ background: PEACH, color: "#fff" }}
              >
                Take Free Skin Test <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
            <Link to="/shop">
              <button
                className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-semibold border-2 transition-all hover:bg-gray-50"
                style={{ borderColor: OLIVE, color: OLIVE }}
              >
                View Plans
              </button>
            </Link>
          </div>
          <p className="text-xs" style={{ color: "#999" }}>Free forever · No credit card · 3-minute quiz</p>
        </div>

        <div className="flex-1 flex justify-center">
          <div
            className="relative rounded-3xl flex items-center justify-center overflow-hidden"
            style={{ width: 340, height: 380, background: `linear-gradient(145deg, ${PEACH}33 0%, #C8E6C9 100%)` }}
          >
            <div className="absolute inset-6 rounded-2xl flex flex-col items-center justify-center gap-4 text-center p-6"
              style={{ background: "rgba(255,255,255,0.65)", backdropFilter: "blur(12px)" }}>
              <div className="text-5xl">✨</div>
              <div className="font-serif text-2xl font-normal" style={{ color: OLIVE }}>Your Skin Score</div>
              <div className="text-6xl font-bold" style={{ color: PEACH }}>82</div>
              <div className="text-sm" style={{ color: "#666" }}>Hydration · Clarity · Texture</div>
              <div className="w-full space-y-2">
                {[["Hydration", 78], ["Clarity", 85], ["Texture", 83]].map(([l, v]) => (
                  <div key={l} className="flex items-center gap-2 text-xs" style={{ color: "#555" }}>
                    <span className="w-14 text-left">{l}</span>
                    <div className="flex-1 h-1.5 rounded-full" style={{ background: "#E0E0E0" }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${v}%`, background: PEACH }} />
                    </div>
                    <span className="w-6 text-right font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── How it works ─────────────────────────────────────────────────────────────
const HOW_STEPS = [
  { emoji: "🧪", title: "Take Skin Test", desc: "Answer 10 simple questions about your skin, lifestyle & diet" },
  { emoji: "💊", title: "Get Custom Kit", desc: "Our dermatologists create your personalised skincare routine" },
  { emoji: "✨", title: "See Results", desc: "Follow your routine and see visible results in 30 days" },
];

function HowItWorks() {
  return (
    <section className="py-20 px-5" style={{ background: CREAM }}>
      <div className="max-w-5xl mx-auto">
        <FadeIn className="text-center mb-14">
          <h2 className="font-serif text-3xl md:text-4xl font-normal mb-3" style={{ color: CHARCOAL }}>Your Journey to Clear Skin</h2>
          <p className="text-base" style={{ color: "#777" }}>Three steps to the skin you've always wanted</p>
        </FadeIn>
        <div className="grid md:grid-cols-3 gap-8 relative">
          <div className="hidden md:block absolute top-10 left-[22%] right-[22%] h-0.5" style={{ background: `linear-gradient(90deg, ${PEACH}, ${OLIVE})` }} />
          {HOW_STEPS.map((step, i) => (
            <FadeIn key={step.title} delay={i * 120} className="text-center space-y-4">
              <div className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-md relative z-10" style={{ background: i === 1 ? OLIVE : "#fff", border: `2px solid ${i === 1 ? OLIVE : "#E8E8E8"}` }}>
                {step.emoji}
              </div>
              <div>
                <div className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: PEACH }}>Step {i + 1}</div>
                <h3 className="font-semibold text-lg mb-2" style={{ color: CHARCOAL }}>{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#777" }}>{step.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Skin concerns ────────────────────────────────────────────────────────────
const CONCERNS = [
  { emoji: "🫧", label: "Acne & Pimples", concern: "acne" },
  { emoji: "🌑", label: "Pigmentation", concern: "hyperpigmentation" },
  { emoji: "✨", label: "Dullness & Glow", concern: "dullness" },
  { emoji: "🕐", label: "Anti-Aging", concern: "anti-aging" },
  { emoji: "💧", label: "Dry & Sensitive", concern: "sensitivity" },
  { emoji: "👁️", label: "Dark Circles", concern: "dark-circles" },
];

function SkinConcerns() {
  return (
    <section className="py-20 px-5" style={{ background: "#F5FAF4" }}>
      <div className="max-w-5xl mx-auto">
        <FadeIn className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-normal mb-3" style={{ color: CHARCOAL }}>What's Your Skin Concern?</h2>
          <p style={{ color: "#777" }}>Find the right routine for your unique skin</p>
        </FadeIn>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {CONCERNS.map((c, i) => (
            <FadeIn key={c.label} delay={i * 60}>
              <Link to={`/register`}>
                <div
                  className="group rounded-2xl p-5 border-2 cursor-pointer transition-all hover:-translate-y-1 hover:shadow-lg bg-white flex flex-col items-center text-center gap-3"
                  style={{ borderColor: "#E8EDE8" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = PEACH; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "#E8EDE8"; }}
                >
                  <div className="text-3xl">{c.emoji}</div>
                  <p className="font-semibold text-sm" style={{ color: CHARCOAL }}>{c.label}</p>
                  <span className="text-xs flex items-center gap-1 font-medium" style={{ color: PEACH }}>
                    Shop Now <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Product card ─────────────────────────────────────────────────────────────
function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/products/${product.id}`}>
      <div className="group rounded-2xl border bg-white overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl cursor-pointer" style={{ borderColor: "#E8EDE8" }}>
        <div className="h-48 flex items-center justify-center relative overflow-hidden" style={{ background: `linear-gradient(135deg, #FEF0EB, #EEF4EC)` }}>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="text-5xl opacity-40">🧴</div>
          )}
        </div>
        <div className="p-4 space-y-2">
          <div className="flex flex-wrap gap-1">
            {product.concerns.slice(0, 2).map(c => (
              <span key={c} className="text-[10px] font-medium px-2 py-0.5 rounded-full capitalize" style={{ background: "#FDE8DF", color: "#C05F3C" }}>{c}</span>
            ))}
          </div>
          <p className="font-semibold text-sm leading-snug" style={{ color: CHARCOAL }}>{product.name}</p>
          <p className="text-xs" style={{ color: "#888" }}>{product.brand}</p>
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-3 w-3" style={{ fill: i < Math.round(product.rating) ? PEACH : "transparent", color: PEACH }} />
            ))}
            <span className="text-xs ml-1" style={{ color: "#888" }}>({product.reviewCount})</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-base" style={{ color: CHARCOAL }}>₹{product.price}</span>
              {product.originalPrice && <span className="text-xs line-through" style={{ color: "#BBB" }}>₹{product.originalPrice}</span>}
            </div>
            <button
              className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all hover:shadow-md"
              style={{ background: PEACH, color: "#fff" }}
              onClick={e => { e.preventDefault(); e.stopPropagation(); }}
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}

function ProductSkeleton() {
  return (
    <div className="rounded-2xl border bg-white overflow-hidden" style={{ borderColor: "#E8EDE8" }}>
      <div className="h-48 animate-pulse" style={{ background: "#F0F0EE" }} />
      <div className="p-4 space-y-2">
        <div className="h-3 w-16 rounded animate-pulse" style={{ background: "#F0F0EE" }} />
        <div className="h-4 w-3/4 rounded animate-pulse" style={{ background: "#F0F0EE" }} />
        <div className="h-3 w-1/2 rounded animate-pulse" style={{ background: "#F0F0EE" }} />
        <div className="h-4 w-24 rounded animate-pulse" style={{ background: "#F0F0EE" }} />
      </div>
    </div>
  );
}

function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/products")
      .then(r => r.json())
      .then((data: Product[]) => setProducts(data.slice(0, 4)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-20 px-5" style={{ background: CREAM }}>
      <div className="max-w-6xl mx-auto">
        <FadeIn className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl font-normal mb-1" style={{ color: CHARCOAL }}>Bestsellers</h2>
            <p style={{ color: "#777" }}>Loved by thousands of DermaCare users</p>
          </div>
          <Link to="/shop">
            <button className="flex items-center gap-1.5 text-sm font-semibold transition-colors hover:underline" style={{ color: OLIVE }}>
              View all products <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </FadeIn>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {loading
            ? [...Array(4)].map((_, i) => <ProductSkeleton key={i} />)
            : products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </section>
  );
}

// ─── Kits ─────────────────────────────────────────────────────────────────────
function KitCard({ kit, popular }: { kit: Kit; popular?: boolean }) {
  return (
    <Link to={`/register`}>
      <div
        className="relative rounded-2xl border-2 bg-white overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl cursor-pointer"
        style={{ borderColor: popular ? OLIVE : "#E8EDE8" }}
      >
        {popular && (
          <div className="absolute top-3 right-3 text-xs font-bold px-2.5 py-1 rounded-full text-white" style={{ background: OLIVE }}>
            Most Popular
          </div>
        )}
        <div className="h-40 flex items-center justify-center" style={{ background: popular ? `${OLIVE}18` : `${PEACH}18` }}>
          {kit.imageUrl ? (
            <img src={kit.imageUrl} alt={kit.name} className="h-full w-full object-cover" />
          ) : (
            <div className="text-5xl opacity-50">🌿</div>
          )}
        </div>
        <div className="p-5 space-y-3">
          <div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: popular ? `${OLIVE}18` : "#FDE8DF", color: popular ? OLIVE : "#C05F3C" }}>
              {kit.concern}
            </span>
          </div>
          <h3 className="font-semibold text-base leading-snug" style={{ color: CHARCOAL }}>{kit.name}</h3>
          <p className="text-sm leading-relaxed" style={{ color: "#777" }}>{kit.description?.slice(0, 90)}{(kit.description?.length ?? 0) > 90 ? "…" : ""}</p>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-lg" style={{ color: CHARCOAL }}>₹{kit.price}</span>
              {kit.originalPrice && <span className="text-sm line-through" style={{ color: "#BBB" }}>₹{kit.originalPrice}</span>}
            </div>
            <button
              className="text-sm font-semibold px-4 py-2 rounded-xl transition-all hover:shadow-md"
              style={{ background: popular ? OLIVE : PEACH, color: "#fff" }}
            >
              Get This Kit
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}

function KitsSkeleton() {
  return <div className="rounded-2xl border h-80 animate-pulse" style={{ borderColor: "#E8EDE8", background: "#F5F5F3" }} />;
}

function KitsSection() {
  const [kits, setKits] = useState<Kit[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/kits")
      .then(r => r.json())
      .then((data: Kit[]) => setKits(data.slice(0, 4)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-20 px-5" style={{ background: "#F0F5EE" }}>
      <div className="max-w-6xl mx-auto">
        <FadeIn className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-normal mb-3" style={{ color: CHARCOAL }}>Personalised Skin Kits</h2>
          <p style={{ color: "#777" }}>Curated bundles built for your specific concern — at a better price</p>
        </FadeIn>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {loading
            ? [...Array(4)].map((_, i) => <KitsSkeleton key={i} />)
            : kits.map((k, i) => (
                <FadeIn key={k.id} delay={i * 80}>
                  <KitCard kit={k} popular={k.concern?.toLowerCase().includes("acne")} />
                </FadeIn>
              ))}
        </div>
      </div>
    </section>
  );
}

// ─── Before / After ───────────────────────────────────────────────────────────
const RESULTS = [
  { name: "Priya S.", city: "Mumbai", concern: "Acne", days: 60, quote: "My skin cleared up completely. The personalised routine made all the difference!", rating: 5 },
  { name: "Ananya R.", city: "Bangalore", concern: "Pigmentation", days: 45, quote: "Dark spots have visibly faded. I feel confident going makeup-free now.", rating: 5 },
  { name: "Divya M.", city: "Delhi", concern: "Anti-Aging", days: 90, quote: "Fine lines around my eyes are so much less noticeable. Absolutely worth it!", rating: 5 },
];

function BeforeAfter() {
  return (
    <section className="py-20 px-5" style={{ background: "#FEF3EE" }}>
      <div className="max-w-5xl mx-auto">
        <FadeIn className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-normal mb-3" style={{ color: CHARCOAL }}>Real Results, Real People</h2>
          <p style={{ color: "#777" }}>Verified transformations from our community</p>
        </FadeIn>
        <div className="grid md:grid-cols-3 gap-6">
          {RESULTS.map((r, i) => (
            <FadeIn key={r.name} delay={i * 100}>
              <div className="rounded-2xl bg-white overflow-hidden shadow-sm border" style={{ borderColor: "#F0E0D8" }}>
                <div className="h-44 flex" style={{ background: "#F5F0EC" }}>
                  <div className="flex-1 flex items-center justify-center border-r text-xs font-medium" style={{ borderColor: "#EEE", color: "#AAA" }}>
                    <div className="text-center">
                      <div className="text-3xl mb-2 opacity-30">📷</div>
                      Before
                    </div>
                  </div>
                  <div className="flex-1 flex items-center justify-center text-xs font-medium" style={{ background: "#EEF4EC", color: "#AAA" }}>
                    <div className="text-center">
                      <div className="text-3xl mb-2 opacity-30">✨</div>
                      After
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, j) => <Star key={j} className="h-3.5 w-3.5" style={{ fill: PEACH, color: PEACH }} />)}
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: CHARCOAL }}>"{r.quote}"</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold" style={{ color: CHARCOAL }}>{r.name}</p>
                      <p className="text-xs" style={{ color: "#888" }}>{r.city}</p>
                    </div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: "#FDE8DF", color: "#C05F3C" }}>
                      {r.concern} · {r.days}d
                    </span>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Reviews ──────────────────────────────────────────────────────────────────
const REVIEWS = [
  { name: "Shreya K.", city: "Pune", concern: "Acne", text: "I've tried so many products before but nothing worked like DermaCare. My breakouts are 80% gone after 6 weeks!", stars: 5 },
  { name: "Rajan P.", city: "Chennai", concern: "Oily Skin", text: "The niacinamide serum in my kit has been life-changing. Pores look so much smaller and skin feels matte all day.", stars: 5 },
  { name: "Meera T.", city: "Hyderabad", concern: "Pigmentation", text: "Dark spots from old acne scars are finally fading. The vitamin C + sunscreen combo is the key.", stars: 5 },
];

function ReviewsSection() {
  const bars = [{ stars: 5, pct: 72 }, { stars: 4, pct: 18 }, { stars: 3, pct: 7 }, { stars: 2, pct: 2 }, { stars: 1, pct: 1 }];
  return (
    <section className="py-20 px-5" style={{ background: CREAM }}>
      <div className="max-w-6xl mx-auto">
        <FadeIn className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-normal mb-3" style={{ color: CHARCOAL }}>10,000+ Happy Customers</h2>
        </FadeIn>
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          <FadeIn className="lg:w-60 flex-shrink-0 space-y-4">
            <div className="text-center">
              <div className="text-6xl font-bold" style={{ color: CHARCOAL }}>4.7</div>
              <div className="flex justify-center gap-0.5 my-2">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-5 w-5" style={{ fill: PEACH, color: PEACH }} />)}
              </div>
              <p className="text-sm" style={{ color: "#888" }}>Based on 10,000+ reviews</p>
            </div>
            <div className="space-y-2">
              {bars.map(b => (
                <div key={b.stars} className="flex items-center gap-2 text-xs" style={{ color: "#777" }}>
                  <span className="w-6 text-right">{b.stars}★</span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "#EEE" }}>
                    <div className="h-full rounded-full" style={{ width: `${b.pct}%`, background: PEACH }} />
                  </div>
                  <span className="w-8">{b.pct}%</span>
                </div>
              ))}
            </div>
          </FadeIn>
          <div className="flex-1 grid md:grid-cols-3 gap-5">
            {REVIEWS.map((r, i) => (
              <FadeIn key={r.name} delay={i * 80}>
                <div className="rounded-2xl border bg-white p-5 space-y-3" style={{ borderColor: "#E8EDE8" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm text-white flex-shrink-0" style={{ background: OLIVE }}>
                      {r.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: CHARCOAL }}>{r.name}</p>
                      <p className="text-xs" style={{ color: "#888" }}>{r.city}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(r.stars)].map((_, j) => <Star key={j} className="h-3.5 w-3.5" style={{ fill: PEACH, color: PEACH }} />)}
                  </div>
                  <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: "#FDE8DF", color: "#C05F3C" }}>{r.concern}</span>
                  <p className="text-sm leading-relaxed" style={{ color: "#555" }}>"{r.text}"</p>
                  <div className="flex items-center gap-1 text-xs" style={{ color: "#4CAF50" }}>
                    <CheckCircle2 className="h-3 w-3" />
                    Verified Purchase
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Science section ──────────────────────────────────────────────────────────
const SCIENCES = [
  { icon: FlaskConical, title: "Dermatology", color: "#E8F4FD", emoji: "🔬", desc: "Clinically proven ingredients like Niacinamide, Retinol & Vitamin C — backed by peer-reviewed research." },
  { icon: Sprout, title: "Ayurveda", color: "#EEF4EC", emoji: "🌿", desc: "Ancient herbs like Turmeric, Neem & Manjistha for deep healing passed down through generations." },
  { icon: Salad, title: "Nutrition", color: "#FEF3EE", emoji: "🥗", desc: "Inside-out approach — gut health equals clear skin. Your diet is your first skincare product." },
];

function ScienceSection() {
  return (
    <section className="py-20 px-5" style={{ background: "#F5FAF4" }}>
      <div className="max-w-5xl mx-auto">
        <FadeIn className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-normal mb-3" style={{ color: CHARCOAL }}>The 3-Science Formula</h2>
          <p style={{ color: "#777" }}>No shortcuts. No trends. Just what the science actually says.</p>
        </FadeIn>
        <div className="grid md:grid-cols-3 gap-6">
          {SCIENCES.map((s, i) => (
            <FadeIn key={s.title} delay={i * 100}>
              <div className="rounded-2xl p-7 text-center space-y-4 border border-transparent hover:shadow-lg transition-all" style={{ background: s.color }}>
                <div className="text-4xl">{s.emoji}</div>
                <h3 className="font-serif text-xl font-normal" style={{ color: CHARCOAL }}>{s.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#666" }}>{s.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA Banner ───────────────────────────────────────────────────────────────
function CTABanner() {
  return (
    <section className="py-20 px-5" style={{ background: OLIVE }}>
      <FadeIn className="max-w-2xl mx-auto text-center space-y-6">
        <h2 className="font-serif text-3xl md:text-4xl font-normal text-white">Ready for Clear Skin?</h2>
        <p className="text-base opacity-80 text-white leading-relaxed">
          Take the free 2-minute skin test and get your personalised kit tailored to your unique skin needs.
        </p>
        <Link to="/register">
          <button
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-base font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
            style={{ background: PEACH, color: "#fff" }}
          >
            Start Free Skin Test <ArrowRight className="h-4 w-4" />
          </button>
        </Link>
      </FadeIn>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  const cols = [
    { title: "Company", links: ["About", "Blog", "Careers"] },
    { title: "Products", links: ["All Products", "Kits", "Offers"] },
    { title: "Support", links: ["Contact", "FAQ", "Returns"] },
    { title: "Legal", links: ["Privacy", "Terms"] },
  ];
  return (
    <footer className="border-t py-14 px-5" style={{ background: CREAM, borderColor: "#DDE8DB" }}>
      <div className="max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          <div className="lg:col-span-1 space-y-3">
            <div className="flex items-center gap-2 font-serif text-xl font-bold" style={{ color: OLIVE }}>
              <Leaf className="h-5 w-5" style={{ color: PEACH }} />
              DermaCare
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "#888" }}>India's first personalised skincare combining Dermatology, Ayurveda & Nutrition.</p>
            <div className="flex gap-3 pt-1">
              {[Instagram, Youtube, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:opacity-80" style={{ background: "#EEF4EC", color: OLIVE }}>
                  <Icon className="h-4 w-4" />
                </a>
              ))}
              <a href="https://wa.me/919999999999" className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:opacity-80" style={{ background: "#E8F5E9", color: "#25D366" }}>
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>
          {cols.map(col => (
            <div key={col.title}>
              <h4 className="font-semibold text-sm mb-3" style={{ color: CHARCOAL }}>{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map(l => (
                  <li key={l}>
                    <a href="#" className="text-sm hover:underline transition-colors" style={{ color: "#888" }}>{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs" style={{ borderColor: "#DDE8DB", color: "#AAA" }}>
          <span>© 2026 DermaCare. Made with ❤️ in India 🇮🇳</span>
          <span>Science-backed skincare, personalised for you.</span>
        </div>
      </div>
    </footer>
  );
}

// ─── WhatsApp FAB ─────────────────────────────────────────────────────────────
function WhatsAppFAB() {
  return (
    <a
      href="https://wa.me/919999999999"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full px-4 py-3 shadow-xl transition-all hover:shadow-2xl hover:-translate-y-0.5"
      style={{ background: "#25D366", color: "#fff" }}
    >
      <MessageCircle className="h-5 w-5 fill-white" />
      <span className="text-sm font-semibold">Chat with us</span>
    </a>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="min-h-screen" style={{ background: CREAM, color: CHARCOAL }}>
      <LandingNav />
      <TrustBar />
      <Hero />
      <HowItWorks />
      <SkinConcerns />
      <FeaturedProducts />
      <KitsSection />
      <BeforeAfter />
      <ReviewsSection />
      <ScienceSection />
      <CTABanner />
      <Footer />
      <WhatsAppFAB />
    </div>
  );
}
