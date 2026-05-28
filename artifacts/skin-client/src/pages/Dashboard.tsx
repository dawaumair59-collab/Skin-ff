import { useState, useRef } from "react";
import {
  useGetDashboardSummary, getGetDashboardSummaryQueryKey,
  useListOrders, getListOrdersQueryKey,
  useListProgressEntries, getListProgressEntriesQueryKey,
  useListRoutines, getListRoutinesQueryKey,
  useUpdateMyProfile, getGetMyProfileQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  LayoutDashboard, Droplets, Package, ShoppingBag, Camera,
  UserRound, Settings, ChevronRight, TrendingUp, RefreshCw,
  MessageCircle, Phone, CalendarClock, Lightbulb, Sparkles,
  FlaskConical, CheckCircle2, Circle, Clock, Truck, XCircle,
  CheckCheck, AlertCircle, Eye, Lock, Trash2, Menu, X,
  Star, BookOpen, ArrowRight,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

type Section =
  | "overview"
  | "skin-profile"
  | "my-kit"
  | "orders"
  | "progress"
  | "coach"
  | "settings";

const NAV_ITEMS: { id: Section; label: string; icon: React.ElementType }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "skin-profile", label: "My Skin Profile", icon: Droplets },
  { id: "my-kit", label: "My Kit", icon: Package },
  { id: "orders", label: "My Orders", icon: ShoppingBag },
  { id: "progress", label: "Progress Photos", icon: Camera },
  { id: "coach", label: "My Skin Coach", icon: UserRound },
  { id: "settings", label: "Settings", icon: Settings },
];

const TIPS = [
  "Apply SPF every morning, even indoors — UV rays pass through windows.",
  "Never skip moisturizer even if your skin is oily.",
  "Change your pillowcase at least twice a week to prevent breakouts.",
  "Drink at least 8 glasses of water daily for plump, glowing skin.",
  "Always apply products from thinnest to thickest consistency.",
];

const ORDER_STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending:   { label: "Pending",   color: "bg-yellow-100 text-yellow-700 border-yellow-200",  icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-700 border-blue-200",         icon: CheckCircle2 },
  shipped:   { label: "Shipped",   color: "bg-indigo-100 text-indigo-700 border-indigo-200",   icon: Truck },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-700 border-green-200",      icon: CheckCheck },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700 border-red-200",            icon: XCircle },
};

function ScoreRing({ score }: { score: number }) {
  const r = 56;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = score >= 70 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626";
  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" width="160" height="160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#f0fdf4" strokeWidth="10" />
        <circle cx="80" cy="80" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${fill} ${circ}`} style={{ transition: "stroke-dasharray 1.2s ease" }} />
      </svg>
      <div className="text-center z-10">
        <div className="text-4xl font-bold text-foreground" data-testid="text-skin-score">{score}</div>
        <div className="text-xs text-muted-foreground font-medium">/ 100</div>
        <div className="text-[10px] text-muted-foreground">skin score</div>
      </div>
    </div>
  );
}

function SectionSkeleton() {
  return (
    <div className="space-y-4 p-1">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
      <Skeleton className="h-48 rounded-xl" />
    </div>
  );
}

/* ─────────────────────────────────────────
   OVERVIEW SECTION
───────────────────────────────────────── */
function Overview({ user, summary, isLoading }: { user: any; summary: any; isLoading: boolean }) {
  const firstName = user?.fullName?.split(" ")[0] ?? "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const tip = TIPS[new Date().getDay() % TIPS.length];
  const chartData = (summary?.recentProgress ?? []).slice().reverse().map((p: any) => ({
    date: format(new Date(p.createdAt), "MMM d"),
    score: p.overallScore,
  }));

  if (isLoading) return <SectionSkeleton />;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{greeting}, {firstName}! 👋</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {summary?.latestAnalysis ? `Skin type: ${summary.latestAnalysis.skinType}` : "Take the skin quiz to get started"}
          </p>
        </div>
        {!summary?.latestAnalysis && (
          <Link to="/quiz"><Button className="gap-2 shrink-0"><Sparkles className="h-4 w-4" /> Take Skin Quiz</Button></Link>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="col-span-2 lg:col-span-1 flex items-center justify-center py-2">
          <CardContent className="pt-4 flex flex-col items-center gap-2">
            {summary?.skinScore != null ? (
              <ScoreRing score={summary.skinScore} />
            ) : (
              <div className="w-40 h-40 rounded-full border-2 border-dashed border-border flex items-center justify-center">
                <p className="text-xs text-muted-foreground text-center px-4">Take quiz for score</p>
              </div>
            )}
          </CardContent>
        </Card>
        {[
          { label: "Current Kit", value: summary?.currentKit ?? "—", icon: Package, to: "#", sub: "Active kit" },
          { label: "Days on Routine", value: summary?.streakDays ?? 0, icon: TrendingUp, to: "/progress", sub: "day streak" },
          { label: "Total Orders", value: summary?.ordersCount ?? 0, icon: ShoppingBag, to: "/orders", sub: "orders placed" },
        ].map(({ label, value, icon: Icon, to, sub }) => (
          <Card key={label} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start justify-between mb-3">
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground truncate">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Reorder Kit", icon: RefreshCw, to: "/kits", color: "bg-primary/10 text-primary" },
            { label: "Chat Coach", icon: MessageCircle, to: "#coach", color: "bg-blue-100 text-blue-700" },
            { label: "Upload Photo", icon: Camera, to: "#progress", color: "bg-purple-100 text-purple-700" },
            { label: "View Results", icon: Star, to: "#skin-profile", color: "bg-amber-100 text-amber-700" },
          ].map(({ label, icon: Icon, to, color }) => (
            <Link key={label} to={to}>
              <div className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer bg-card group">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} group-hover:scale-110 transition-transform`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium text-foreground text-center">{label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Progress chart + tip */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Skin Progress</CardTitle>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-40 flex items-center justify-center flex-col gap-2">
                <TrendingUp className="h-8 w-8 text-muted-foreground/30" />
                <p className="text-sm text-muted-foreground">No progress data yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(150 12% 92%)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(150 8% 60%)" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="hsl(150 8% 60%)" />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Line type="monotone" dataKey="score" stroke="hsl(152 28% 38%)" strokeWidth={2} dot={{ r: 3 }} name="Score" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="pt-6 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <Lightbulb className="h-4 w-4 text-amber-600" />
              </div>
              <p className="text-sm font-semibold text-amber-800">Tip of the Day</p>
            </div>
            <p className="text-sm text-amber-700 leading-relaxed">💡 {tip}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   SKIN PROFILE SECTION
───────────────────────────────────────── */
function SkinProfile({ summary, isLoading }: { summary: any; isLoading: boolean }) {
  if (isLoading) return <SectionSkeleton />;
  const analysis = summary?.latestAnalysis;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">My Skin Profile</h2>
        <p className="text-sm text-muted-foreground mt-1">Your personalized skin analysis results</p>
      </div>
      {!analysis ? (
        <Card className="border-dashed border-2">
          <CardContent className="py-16 text-center space-y-4">
            <FlaskConical className="h-14 w-14 text-muted-foreground/30 mx-auto" />
            <div>
              <p className="font-semibold text-foreground">No skin test taken yet</p>
              <p className="text-sm text-muted-foreground mt-1">Take your skin test to see your personalized profile</p>
            </div>
            <Link to="/quiz"><Button className="gap-2"><Sparkles className="h-4 w-4" /> Take Skin Test Now</Button></Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <Card>
              <CardContent className="pt-6 flex flex-col items-center gap-4">
                <ScoreRing score={summary.skinScore ?? 0} />
                <div className="text-center">
                  <p className="font-bold text-lg text-foreground capitalize">{analysis.skinType} Skin</p>
                  <p className="text-xs text-muted-foreground">Based on your skin test</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Main Concerns</p>
                  <div className="flex flex-wrap gap-2">
                    {(analysis.concerns ?? []).map((c: string) => (
                      <Badge key={c} className="capitalize bg-rose-100 text-rose-700 border-rose-200">{c}</Badge>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Top Recommendation</p>
                  <p className="text-sm text-foreground leading-relaxed">{(analysis.recommendations ?? [])[0]}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Skin Score Breakdown</p>
                  {[
                    { label: "Hydration", value: 72 },
                    { label: "Clarity", value: 65 },
                    { label: "Texture", value: 78 },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center gap-3 mb-2">
                      <span className="text-xs text-muted-foreground w-16">{label}</span>
                      <Progress value={value} className="flex-1 h-2" />
                      <span className="text-xs font-medium text-foreground w-6">{value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="flex justify-end">
            <Link to="/quiz">
              <Button variant="outline" size="sm" className="gap-2">
                <RefreshCw className="h-3.5 w-3.5" /> Retake Skin Test
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   MY KIT SECTION
───────────────────────────────────────── */
function MyKit({ routines, isLoading }: { routines: any[]; isLoading: boolean }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const toggle = (key: string) => setChecked(p => ({ ...p, [key]: !p[key] }));
  const amRoutine = routines.find(r => r.timeOfDay === "morning");
  const pmRoutine = routines.find(r => r.timeOfDay === "evening" || r.timeOfDay === "night");

  const dayOnRoutine = 14;
  const totalDays = 90;
  const pct = Math.round((dayOnRoutine / totalDays) * 100);

  if (isLoading) return <SectionSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">My Kit</h2>
          <p className="text-sm text-muted-foreground mt-1">Your daily skincare routine</p>
        </div>
        <Link to="/kits">
          <Button size="sm" className="gap-2"><RefreshCw className="h-3.5 w-3.5" /> Reorder Kit</Button>
        </Link>
      </div>

      {/* Progress */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="pt-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-foreground">Day {dayOnRoutine} of {totalDays}</p>
            <Badge className="bg-primary/10 text-primary border-primary/20">{pct}% complete</Badge>
          </div>
          <Progress value={pct} className="h-2.5" />
          <p className="text-xs text-muted-foreground">Keep going! Visible results typically appear around Day 30.</p>
        </CardContent>
      </Card>

      {routines.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="py-12 text-center space-y-3">
            <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto" />
            <p className="font-medium text-foreground">No routines set up yet</p>
            <p className="text-sm text-muted-foreground">Complete the skin quiz to get your personalized routine</p>
            <Link to="/routines"><Button variant="outline" size="sm">Set up routines</Button></Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {[
            { routine: amRoutine, label: "☀️ Morning Routine (AM)", bg: "bg-amber-50 border-amber-200" },
            { routine: pmRoutine, label: "🌙 Night Routine (PM)", bg: "bg-indigo-50 border-indigo-200" },
          ].map(({ routine, label, bg }) => routine ? (
            <Card key={label} className={`border ${bg}`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">{label}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {(routine.steps ?? []).map((step: any, i: number) => {
                  const key = `${routine.id}-${i}`;
                  return (
                    <button
                      key={key}
                      onClick={() => toggle(key)}
                      className="w-full flex items-start gap-3 text-left group"
                    >
                      <div className="mt-0.5 shrink-0">
                        {checked[key]
                          ? <CheckCircle2 className="h-4 w-4 text-green-600" />
                          : <Circle className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary/60" />
                        }
                      </div>
                      <div>
                        <p className={`text-xs font-semibold ${checked[key] ? "line-through text-muted-foreground" : "text-foreground"}`}>
                          Step {i + 1}: {step.productName}
                        </p>
                        <p className="text-xs text-muted-foreground">{step.instruction}</p>
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          ) : null)}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   MY ORDERS SECTION
───────────────────────────────────────── */
function MyOrders({ orders, isLoading }: { orders: any[]; isLoading: boolean }) {
  const [selected, setSelected] = useState<any | null>(null);

  if (isLoading) return <SectionSkeleton />;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">My Orders</h2>
        <p className="text-sm text-muted-foreground mt-1">{orders.length} orders placed</p>
      </div>

      {orders.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="py-14 text-center space-y-3">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/30 mx-auto" />
            <p className="font-medium text-foreground">No orders yet</p>
            <Link to="/kits"><Button size="sm" className="gap-2"><ArrowRight className="h-3.5 w-3.5" /> Shop Now</Button></Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            const cfg = ORDER_STATUS_CONFIG[order.status] ?? ORDER_STATUS_CONFIG.pending;
            const Icon = cfg.icon;
            return (
              <Card key={order.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm text-foreground">Order #{order.id}</p>
                        <Badge className={`text-[10px] border ${cfg.color} flex items-center gap-1`}>
                          <Icon className="h-3 w-3" /> {cfg.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(order.createdAt), "d MMM yyyy")} · {order.items?.length ?? 0} item{(order.items?.length ?? 0) !== 1 ? "s" : ""}
                      </p>
                      <div className="flex gap-2 flex-wrap mt-1">
                        {(order.items ?? []).slice(0, 3).map((item: any, i: number) => (
                          <span key={i} className="text-xs bg-muted/60 rounded-full px-2 py-0.5 text-foreground">
                            {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-2">
                      <p className="font-bold text-foreground">₹{Math.round(order.totalAmount).toLocaleString("en-IN")}</p>
                      <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => setSelected(order)}>
                        <Eye className="h-3 w-3 mr-1" /> Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Order detail modal */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Order #{selected?.id}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {(() => {
                  const cfg = ORDER_STATUS_CONFIG[selected.status] ?? ORDER_STATUS_CONFIG.pending;
                  const Icon = cfg.icon;
                  return <Badge className={`border ${cfg.color} gap-1`}><Icon className="h-3 w-3" />{cfg.label}</Badge>;
                })()}
                <span className="text-xs text-muted-foreground">{format(new Date(selected.createdAt), "d MMM yyyy, HH:mm")}</span>
              </div>

              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Items</p>
                <div className="space-y-2">
                  {(selected.items ?? []).map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{item.name} × {item.quantity}</span>
                      <span className="font-medium">₹{Math.round(item.price * item.quantity).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>₹{Math.round(selected.totalAmount).toLocaleString("en-IN")}</span>
              </div>

              {/* Timeline */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-3">Order Timeline</p>
                {["Ordered", "Confirmed", "Shipped", "Delivered"].map((step, i) => {
                  const statusIdx = ["pending", "confirmed", "shipped", "delivered"].indexOf(selected.status);
                  const done = i <= statusIdx;
                  return (
                    <div key={step} className="flex items-center gap-3 mb-2">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                        {done ? <CheckCheck className="h-3 w-3" /> : <Circle className="h-3 w-3 text-muted-foreground" />}
                      </div>
                      <span className={`text-sm ${done ? "font-medium text-foreground" : "text-muted-foreground"}`}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─────────────────────────────────────────
   PROGRESS PHOTOS SECTION
───────────────────────────────────────── */
function ProgressPhotos({ entries, isLoading }: { entries: any[]; isLoading: boolean }) {
  const [notes, setNotes] = useState("");
  if (isLoading) return <SectionSkeleton />;
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">Progress Photos</h2>
        <p className="text-sm text-muted-foreground mt-1">Track your skin transformation over time</p>
      </div>

      {/* Upload card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Upload Today's Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            {["Before Photo", "After Photo"].map(label => (
              <div key={label} className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary/40 hover:bg-muted/30 transition-all">
                <Camera className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className="text-[10px] text-muted-foreground/60 mt-0.5">Click to upload</p>
              </div>
            ))}
          </div>
          <div>
            <Label className="text-xs font-medium">Notes</Label>
            <Textarea
              placeholder="How does your skin feel today?"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              className="mt-1.5 resize-none"
            />
          </div>
          <Button size="sm" className="gap-2"><CheckCircle2 className="h-3.5 w-3.5" /> Save Progress</Button>
        </CardContent>
      </Card>

      {/* Gallery */}
      {entries.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">History</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {entries.map(entry => (
              <Card key={entry.id} className="overflow-hidden">
                <div className="aspect-[4/3] bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                  {entry.photoUrl ? (
                    <img src={entry.photoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="h-10 w-10 text-muted-foreground/30" />
                  )}
                </div>
                <CardContent className="p-3 space-y-1">
                  <div className="flex justify-between items-center">
                    <p className="text-xs font-semibold text-foreground">{format(new Date(entry.createdAt), "d MMM yyyy")}</p>
                    <Badge variant="outline" className="text-[10px]">Score: {entry.overallScore}</Badge>
                  </div>
                  {entry.notes && <p className="text-xs text-muted-foreground line-clamp-1">{entry.notes}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-10 text-muted-foreground">
          <Camera className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No progress photos yet. Upload your first one above!</p>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   MY SKIN COACH SECTION
───────────────────────────────────────── */
function MySkinCoach() {
  const [message, setMessage] = useState("");
  const coachTips = [
    { tip: "Use your niacinamide serum after cleansing, not mixed with Vitamin C.", date: "2 days ago" },
    { tip: "Your skin is responding well — keep up the consistency!", date: "5 days ago" },
    { tip: "Don't forget SPF even on cloudy days.", date: "1 week ago" },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-foreground">My Skin Coach</h2>
        <p className="text-sm text-muted-foreground mt-1">Your dedicated skin expert</p>
      </div>

      {/* Coach card */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-5 flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-xl font-bold text-primary shrink-0">
            MA
          </div>
          <div className="space-y-1">
            <p className="font-bold text-foreground">Dr. Meera Anjali</p>
            <p className="text-xs text-muted-foreground">MD Dermatology · AIIMS Delhi · 12 years exp.</p>
            <Badge className="bg-green-100 text-green-700 border-green-200 text-[10px]">● Online now</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Contact options */}
      <div className="grid sm:grid-cols-2 gap-3">
        <a href="https://wa.me/919999999999" target="_blank" rel="noopener noreferrer">
          <Button variant="outline" className="w-full gap-2 border-green-200 text-green-700 hover:bg-green-50">
            <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
          </Button>
        </a>
        <Button variant="outline" className="gap-2">
          <CalendarClock className="h-4 w-4" /> Schedule a Call
        </Button>
      </div>

      {/* Send message */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Send a Message</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            placeholder="Ask your coach anything about your skin..."
            rows={3}
            value={message}
            onChange={e => setMessage(e.target.value)}
            className="resize-none"
          />
          <Button size="sm" disabled={!message.trim()} className="gap-2">
            <Phone className="h-3.5 w-3.5" /> Send Message
          </Button>
        </CardContent>
      </Card>

      {/* Recent tips */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Recent Tips from Your Coach</h3>
        <div className="space-y-3">
          {coachTips.map(({ tip, date }) => (
            <Card key={tip}>
              <CardContent className="p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-foreground leading-relaxed">{tip}</p>
                  <p className="text-xs text-muted-foreground mt-1">{date}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   SETTINGS SECTION
───────────────────────────────────────── */
function SettingsSection({ user, setUser }: { user: any; setUser: (u: any) => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const updateProfile = useUpdateMyProfile();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    routineReminders: true,
    weeklyTips: false,
    promos: false,
  });

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName ?? "",
    email: user?.email ?? "",
  });

  const handleSaveProfile = () => {
    updateProfile.mutate(
      { data: { fullName: profileForm.fullName } },
      {
        onSuccess: (data) => {
          qc.invalidateQueries({ queryKey: getGetMyProfileQueryKey() });
          setUser({ ...user, ...data });
          toast({ title: "Profile updated!" });
        },
        onError: () => toast({ title: "Failed to update profile", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your account preferences</p>
      </div>

      {/* Personal info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Full Name</Label>
              <Input
                value={profileForm.fullName}
                onChange={e => setProfileForm(p => ({ ...p, fullName: e.target.value }))}
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Email</Label>
              <Input value={profileForm.email} disabled className="h-10 opacity-60" />
            </div>
          </div>
          <Button
            size="sm"
            onClick={handleSaveProfile}
            disabled={updateProfile.isPending}
            className="gap-2"
          >
            {updateProfile.isPending ? "Saving..." : "Update Profile"}
          </Button>
        </CardContent>
      </Card>

      {/* Change password */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="h-4 w-4" /> Change Password
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {["Current Password", "New Password", "Confirm New Password"].map(label => (
            <div key={label} className="space-y-1.5">
              <Label className="text-sm font-medium">{label}</Label>
              <Input type="password" placeholder="••••••••" className="h-10" />
            </div>
          ))}
          <Button size="sm" variant="outline">Update Password</Button>
        </CardContent>
      </Card>

      {/* Notification preferences */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: "orderUpdates", label: "Order Updates", desc: "Shipping and delivery notifications" },
            { key: "routineReminders", label: "Routine Reminders", desc: "Daily AM/PM routine reminders" },
            { key: "weeklyTips", label: "Weekly Skin Tips", desc: "Personalized skincare advice" },
            { key: "promos", label: "Promotional Offers", desc: "Deals and new product launches" },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <Switch
                checked={(notifications as any)[key]}
                onCheckedChange={v => setNotifications(p => ({ ...p, [key]: v }))}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-red-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-red-600 flex items-center gap-2">
            <AlertCircle className="h-4 w-4" /> Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Deleting your account is permanent and cannot be undone. All your data, including skin test results and order history, will be lost.
          </p>
          {!showDeleteConfirm ? (
            <Button
              variant="destructive"
              size="sm"
              className="gap-2"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Account
            </Button>
          ) : (
            <div className="space-y-3 p-4 border border-red-200 rounded-xl bg-red-50">
              <p className="text-sm font-semibold text-red-700">Are you absolutely sure?</p>
              <p className="text-xs text-red-600">This action cannot be undone.</p>
              <div className="flex gap-2">
                <Button variant="destructive" size="sm">Yes, delete my account</Button>
                <Button variant="outline" size="sm" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN DASHBOARD
───────────────────────────────────────── */
export default function Dashboard() {
  const { user, setUser } = useAuth();
  const [activeSection, setActiveSection] = useState<Section>("overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() },
  });
  const { data: orders = [], isLoading: ordersLoading } = useListOrders({
    query: { queryKey: getListOrdersQueryKey() },
  });
  const { data: progressEntries = [], isLoading: progressLoading } = useListProgressEntries({
    query: { queryKey: getListProgressEntriesQueryKey() },
  });
  const { data: routines = [], isLoading: routinesLoading } = useListRoutines({
    query: { queryKey: getListRoutinesQueryKey() },
  });

  const initials = user?.fullName?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() ?? "U";

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* User info */}
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center text-sm font-bold text-primary shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground truncate">{user?.fullName ?? "User"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
      </div>
      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setActiveSection(id); setMobileSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeSection === id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
            {activeSection === id && <ChevronRight className="h-3.5 w-3.5 ml-auto" />}
          </button>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-background border-r border-border z-50 overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <span className="font-semibold text-sm">Menu</span>
              <button onClick={() => setMobileSidebarOpen(false)}>
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="sticky top-[4.5rem] rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
              <SidebarContent />
            </div>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0">
            {/* Mobile header */}
            <div className="flex items-center justify-between mb-5 lg:hidden">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="flex items-center gap-2 text-sm font-medium text-foreground"
              >
                <Menu className="h-5 w-5" />
                {NAV_ITEMS.find(n => n.id === activeSection)?.label}
              </button>
            </div>

            <div className="bg-card rounded-2xl border border-border p-5 sm:p-7 min-h-[60vh]">
              {activeSection === "overview" && (
                <Overview user={user} summary={summary} isLoading={summaryLoading} />
              )}
              {activeSection === "skin-profile" && (
                <SkinProfile summary={summary} isLoading={summaryLoading} />
              )}
              {activeSection === "my-kit" && (
                <MyKit routines={routines as any[]} isLoading={routinesLoading} />
              )}
              {activeSection === "orders" && (
                <MyOrders orders={orders as any[]} isLoading={ordersLoading} />
              )}
              {activeSection === "progress" && (
                <ProgressPhotos entries={progressEntries as any[]} isLoading={progressLoading} />
              )}
              {activeSection === "coach" && <MySkinCoach />}
              {activeSection === "settings" && (
                <SettingsSection user={user} setUser={setUser} />
              )}
            </div>
          </main>
        </div>

        {/* Mobile bottom tab bar */}
        <nav className="fixed bottom-0 left-0 right-0 z-30 bg-background border-t border-border lg:hidden safe-area-inset-bottom">
          <div className="flex items-center justify-around px-2 py-1.5">
            {NAV_ITEMS.slice(0, 5).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-colors ${
                  activeSection === id ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[9px] font-medium">{label.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
