import { useState } from "react";
import { useListProgressEntries, useCreateProgressEntry, getListProgressEntriesQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, TrendingUp, Droplets, Eye, Layers } from "lucide-react";
import { format } from "date-fns";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from "recharts";

export default function Progress() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [values, setValues] = useState({ overallScore: 70, hydration: 70, clarity: 70, texture: 70 });
  const [notes, setNotes] = useState("");

  const { data: entries, isLoading } = useListProgressEntries({ query: { queryKey: getListProgressEntriesQueryKey() } });
  const createMutation = useCreateProgressEntry();

  const invalidate = () => qc.invalidateQueries({ queryKey: getListProgressEntriesQueryKey() });

  const handleAdd = () => {
    createMutation.mutate(
      { data: { ...values, notes } },
      {
        onSuccess: () => {
          invalidate();
          setShowAdd(false);
          setNotes("");
          setValues({ overallScore: 70, hydration: 70, clarity: 70, texture: 70 });
        },
      }
    );
  };

  const chartData = (entries ?? [])
    .slice().reverse()
    .map(e => ({
      date: format(new Date(e.createdAt), "MMM d"),
      Overall: e.overallScore,
      Hydration: e.hydration,
      Clarity: e.clarity,
      Texture: e.texture,
    }));

  const latest = entries?.[0];
  const radarData = latest
    ? [
        { metric: "Overall", value: latest.overallScore },
        { metric: "Hydration", value: latest.hydration },
        { metric: "Clarity", value: latest.clarity },
        { metric: "Texture", value: latest.texture },
      ]
    : [];

  const metrics = [
    { key: "overallScore" as const, label: "Overall score", icon: TrendingUp, color: "text-primary" },
    { key: "hydration" as const, label: "Hydration", icon: Droplets, color: "text-blue-500" },
    { key: "clarity" as const, label: "Clarity", icon: Eye, color: "text-violet-500" },
    { key: "texture" as const, label: "Texture", icon: Layers, color: "text-amber-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Skin progress</h1>
            <p className="text-sm text-muted-foreground mt-1">Track your skin health over time</p>
          </div>
          <Button size="sm" className="gap-2 self-start" onClick={() => setShowAdd(true)} data-testid="button-add-progress">
            <Plus className="h-4 w-4" /> Log today's skin
          </Button>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
        ) : (entries ?? []).length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-2xl">
            <TrendingUp className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-foreground font-medium mb-1">No progress entries yet</p>
            <p className="text-sm text-muted-foreground mb-6">Start logging your skin weekly to see trends and improvements.</p>
            <Button className="gap-2" onClick={() => setShowAdd(true)}>
              <Plus className="h-4 w-4" /> Log your first entry
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Latest snapshot */}
            {latest && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {metrics.map(({ key, label, icon: Icon, color }) => (
                  <Card key={key}>
                    <CardContent className="pt-5">
                      <div className={`flex items-center gap-1.5 text-xs font-medium mb-2 ${color}`}>
                        <Icon className="h-3.5 w-3.5" /> {label}
                      </div>
                      <p className="text-3xl font-bold text-foreground" data-testid={`stat-${key}`}>{latest[key]}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">/ 100</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-6">
              {/* Line chart */}
              <Card className="md:col-span-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold">Score history</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(150 12% 90%)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(150 8% 60%)" />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="hsl(150 8% 60%)" />
                      <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Line type="monotone" dataKey="Overall" stroke="hsl(152 28% 38%)" strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="Hydration" stroke="hsl(196 48% 52%)" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="Clarity" stroke="hsl(270 38% 58%)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Radar chart */}
              {radarData.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-semibold">Latest snapshot</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={220}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="hsl(150 12% 88%)" />
                        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
                        <Radar dataKey="value" fill="hsl(152 28% 38%)" fillOpacity={0.2} stroke="hsl(152 28% 38%)" strokeWidth={2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* History list */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">History</CardTitle>
              </CardHeader>
              <CardContent className="space-y-0">
                {(entries ?? []).map((entry, idx) => (
                  <div key={entry.id} className={`flex items-center justify-between py-3 ${idx < (entries?.length ?? 0) - 1 ? "border-b border-border/60" : ""}`} data-testid={`row-progress-${entry.id}`}>
                    <div>
                      <p className="text-sm font-medium">{format(new Date(entry.createdAt), "EEEE, MMM d")}</p>
                      {entry.notes && <p className="text-xs text-muted-foreground mt-0.5 italic">"{entry.notes}"</p>}
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <p className="text-xl font-bold text-foreground">{entry.overallScore}</p>
                        <p className="text-xs text-muted-foreground">overall</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Log today's skin</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            {metrics.map(({ key, label, color }) => (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className={`text-sm ${color}`}>{label}</Label>
                  <span className="text-sm font-semibold">{values[key]}</span>
                </div>
                <Slider
                  min={0} max={100} step={1}
                  value={[values[key]]}
                  onValueChange={([v]) => setValues(prev => ({ ...prev, [key]: v }))}
                  data-testid={`slider-${key}`}
                />
              </div>
            ))}
            <div className="space-y-1.5">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="How does your skin feel today? Any changes?"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="resize-none"
                rows={3}
                data-testid="input-progress-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd} disabled={createMutation.isPending} data-testid="button-save-progress">
              {createMutation.isPending ? "Saving..." : "Save entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
