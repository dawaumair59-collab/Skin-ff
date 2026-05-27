import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Leaf, ArrowRight, Shield, FlaskConical, TrendingUp, Star, CheckCircle2 } from "lucide-react";

const steps = [
  { number: "01", title: "Take the Skin Quiz", desc: "Answer 10 science-backed questions about your skin, lifestyle, and concerns. Takes under 3 minutes." },
  { number: "02", title: "Get Your Skin Analysis", desc: "Receive a detailed breakdown of your skin type, active concerns, and a personalized health score." },
  { number: "03", title: "Follow Your Routine", desc: "Get a curated AM/PM routine with clinically validated products matched to your unique profile." },
  { number: "04", title: "Track & Improve", desc: "Log your skin weekly, watch your score climb, and adjust your routine as your skin evolves." },
];

const features = [
  { icon: FlaskConical, title: "Science-Backed Analysis", desc: "Our assessment protocol is developed with dermatologists and validated across thousands of skin types." },
  { icon: Shield, title: "Clinically Vetted Products", desc: "Every product in our catalog is reviewed for ingredient safety, efficacy evidence, and dermatologist approval." },
  { icon: TrendingUp, title: "Visible Progress Tracking", desc: "Weekly check-ins with measurable scores for hydration, clarity, and texture — so you can see real change." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b border-border/60 bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-serif text-xl text-primary font-semibold">
            <Leaf className="h-5 w-5" />
            DermaCare
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-muted-foreground" data-testid="link-login">Sign in</Button>
            </Link>
            <Link to="/register">
              <Button size="sm" data-testid="link-register">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/20 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-6 pt-24 pb-20 text-center relative">
          <Badge variant="secondary" className="mb-6 text-xs font-medium tracking-wide uppercase px-3 py-1">
            Science-backed skincare guidance
          </Badge>
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-normal text-foreground leading-tight mb-6">
            Your skin, finally
            <br />
            <span className="text-primary italic">understood.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            DermaCare gives you a dermatologist-level skin analysis, a personalized routine built
            around your biology, and weekly tracking to see real, measurable improvement.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register">
              <Button size="lg" className="gap-2 px-8 text-base" data-testid="cta-take-quiz">
                Take the skin quiz <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg" className="px-8 text-base">
                Sign in to your account
              </Button>
            </Link>
          </div>
          <p className="text-xs text-muted-foreground mt-5">Free forever · No credit card required · 3-minute quiz</p>
        </div>
      </section>

      {/* Social proof strip */}
      <div className="border-y border-border/60 bg-muted/30">
        <div className="max-w-4xl mx-auto px-6 py-4 flex flex-wrap items-center justify-center gap-8 text-sm text-muted-foreground">
          {["Dermatologist designed", "12,000+ skin analyses", "4.9 average rating", "Clinically validated ingredients"].map(item => (
            <span key={item} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl font-normal text-foreground mb-3">How it works</h2>
          <p className="text-muted-foreground">Four steps to skin you're confident in</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step) => (
            <div key={step.number} className="group">
              <div className="text-4xl font-serif font-normal text-primary/30 mb-4 group-hover:text-primary/50 transition-colors">
                {step.number}
              </div>
              <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/30 border-y border-border/60">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl font-normal text-foreground mb-3">Built on evidence</h2>
            <p className="text-muted-foreground">Not trends. Not influencer recommendations. Science.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-10">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="space-y-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="font-serif text-4xl font-normal text-foreground mb-3">Real skin, real results</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { name: "Priya S.", skin: "Combination skin", quote: "After 6 weeks on my DermaCare routine, my dark spots have faded noticeably. The quiz actually understood my skin better than I did." },
            { name: "Marcus T.", skin: "Oily/acne-prone", quote: "I'd tried everything. DermaCare gave me a targeted routine that cleared my breakouts in 8 weeks without the harsh stuff." },
            { name: "Elena R.", skin: "Sensitive/dry", quote: "The ingredient safety checks gave me such peace of mind. My skin barrier is finally repaired after years of damage." },
          ].map(({ name, skin, quote }) => (
            <div key={name} className="bg-card border border-card-border rounded-xl p-6 space-y-4">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-primary/70 text-primary/70" />)}
              </div>
              <p className="text-sm text-foreground leading-relaxed">"{quote}"</p>
              <div>
                <p className="text-sm font-semibold">{name}</p>
                <p className="text-xs text-muted-foreground">{skin}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary/5 border-t border-border/60">
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <h2 className="font-serif text-4xl font-normal text-foreground mb-4">
            Start understanding your skin today.
          </h2>
          <p className="text-muted-foreground mb-8">Join thousands who've finally found a routine that works.</p>
          <Link to="/register">
            <Button size="lg" className="gap-2 px-10 text-base" data-testid="cta-footer">
              Take the free quiz <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-serif text-base text-primary">
            <Leaf className="h-4 w-4" /> DermaCare
          </div>
          <p>© 2026 DermaCare. Science-backed skincare, personalized for you.</p>
        </div>
      </footer>
    </div>
  );
}
