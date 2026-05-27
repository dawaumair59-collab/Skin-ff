import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  TrendingUp, Calendar, BookOpen, Sparkles,
  ArrowRight, FlaskConical, ClipboardList,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";

function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = score >= 70 ? "hsl(152 28% 38%)" : score >= 50 ? "hsl(35 70% 55%)" : "hsl(0 72% 51%)";

  return (
    <div className="relative w-36 h-36 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" width="144" height="144">
        <circle cx="72" cy="72" r={r} fill="none" stroke="hsl(150 12% 90%)" strokeWidth="8" />
        <circle
          cx="72" cy="72" r={r} fill="none" stroke={color}
          strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${fill} ${circ}`}
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div className="text-center">
        <div className="text-3xl font-bold text-foreground" data-testid="text-skin-score">{score}</div>
        <div className="text-xs text-muted-foreground">skin score</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: summary, isLoading } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() }
  });

  const chartData = summary?.recentProgress
    ?.slice().reverse()
    .map(p => ({
      date: format(new Date(p.createdAt), "MMM d"),
      score: p.overallScore,
      hydration: p.hydration,
      clarity: p.clarity,
    })) ?? [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </main>
      </div>
    );
  }

  const hasAnalysis = !!summary?.latestAnalysis;
  const firstName = user?.fullName?.split(" ")[0] ?? "there";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Good morning, {firstName}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {hasAnalysis ? `Your skin type: ${summary.latestAnalysis!.skinType}` : "Complete your skin quiz to get started"}
            </p>
          </div>
          {!hasAnalysis && (
            <Link to="/quiz">
              <Button className="gap-2" data-testid="button-take-quiz">
                <FlaskConical className="h-4 w-4" /> Take skin quiz
              </Button>
            </Link>
          )}
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="col-span-2 lg:col-span-1">
            <CardContent className="pt-6 flex flex-col items-center gap-2">
              {summary?.skinScore != null
                ? <ScoreRing score={summary.skinScore} />
                : (
                  <div className="w-36 h-36 flex items-center justify-center rounded-full border-2 border-dashed border-border">
                    <span className="text-xs text-muted-foreground text-center px-2">Take quiz for score</span>
                  </div>
                )}
            </CardContent>
          </Card>

          {[
            { label: "Day streak", value: summary?.streakDays ?? 0, icon: TrendingUp, suffix: " days", to: "/progress" },
            { label: "Active routines", value: summary?.routinesCount ?? 0, icon: BookOpen, suffix: "", to: "/routines" },
            { label: "Consultations", value: summary?.consultationsCount ?? 0, icon: Calendar, suffix: " upcoming", to: "/consultations" },
          ].map(({ label, value, icon: Icon, suffix, to }) => (
            <Card key={label} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-3xl font-bold text-foreground mt-1" data-testid={`stat-${label.replace(/\s/g, "-").toLowerCase()}`}>
                      {value}<span className="text-sm font-normal text-muted-foreground">{suffix}</span>
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <Link to={to}>
                  <p className="text-xs text-primary mt-4 flex items-center gap-1 hover:underline">
                    View <ArrowRight className="h-3 w-3" />
                  </p>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Progress chart */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Skin progress</CardTitle>
                <Link to="/progress">
                  <Button variant="ghost" size="sm" className="text-xs gap-1">
                    Add entry <ArrowRight className="h-3 w-3" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {chartData.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-center">
                  <div>
                    <TrendingUp className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No progress entries yet</p>
                    <Link to="/progress">
                      <Button variant="ghost" size="sm" className="mt-2 text-primary">Add your first entry</Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(150 12% 90%)" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(150 8% 60%)" />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="hsl(150 8% 60%)" />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid hsl(150 12% 86%)" }} />
                    <Line type="monotone" dataKey="score" stroke="hsl(152 28% 38%)" strokeWidth={2} dot={{ r: 3 }} name="Overall" />
                    <Line type="monotone" dataKey="hydration" stroke="hsl(196 38% 48%)" strokeWidth={2} dot={false} name="Hydration" />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Skin analysis */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Skin analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!hasAnalysis ? (
                <div className="text-center py-4">
                  <FlaskConical className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-3">Take the quiz to get your analysis</p>
                  <Link to="/quiz">
                    <Button size="sm" className="gap-2">
                      <Sparkles className="h-3 w-3" /> Start quiz
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Skin type</p>
                    <Badge variant="secondary" className="capitalize font-medium">
                      {summary!.latestAnalysis!.skinType}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Active concerns</p>
                    <div className="flex flex-wrap gap-1.5">
                      {summary!.latestAnalysis!.concerns.map(c => (
                        <Badge key={c} variant="outline" className="text-xs capitalize">{c}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Top recommendation</p>
                    <p className="text-xs text-foreground leading-relaxed">
                      {summary!.latestAnalysis!.recommendations[0]}
                    </p>
                  </div>
                  <Link to="/products">
                    <Button variant="outline" size="sm" className="w-full gap-2 mt-2">
                      <ClipboardList className="h-3 w-3" /> See recommended products
                    </Button>
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
