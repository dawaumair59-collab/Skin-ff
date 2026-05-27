import { useState } from "react";
import { useListRoutines, useCreateRoutine, useDeleteRoutine, useUpdateRoutine, useGenerateRoutine, getListRoutinesQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useQueryClient } from "@tanstack/react-query";
import { Sparkles, Plus, Trash2, Sun, Moon, Edit2, GripVertical } from "lucide-react";

function RoutineCard({ routine, onDelete, onToggle }: { routine: any; onDelete: (id: number) => void; onToggle: (id: number, active: boolean) => void }) {
  const timeIcon = routine.timeOfDay === "morning" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />;

  return (
    <Card className={`transition-all duration-200 ${routine.isActive ? "" : "opacity-60"}`} data-testid={`card-routine-${routine.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-primary">{timeIcon}</span>
            <CardTitle className="text-base font-semibold truncate">{routine.name}</CardTitle>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant={routine.isActive ? "default" : "secondary"} className="text-xs">
              {routine.isActive ? "Active" : "Paused"}
            </Badge>
            <Switch
              checked={routine.isActive}
              onCheckedChange={checked => onToggle(routine.id, checked)}
              data-testid={`switch-routine-${routine.id}`}
            />
            <Button
              variant="ghost" size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(routine.id)}
              data-testid={`button-delete-routine-${routine.id}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="outline" className="text-xs capitalize">{routine.timeOfDay}</Badge>
          <span className="text-xs text-muted-foreground">{routine.steps?.length ?? 0} steps</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {(routine.steps ?? []).map((step: any) => (
          <div key={step.order} className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
              {step.order}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{step.productName}</p>
              <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{step.instruction}</p>
            </div>
          </div>
        ))}
        {routine.notes && (
          <p className="text-xs text-muted-foreground italic pt-1">{routine.notes}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function Routines() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTime, setNewTime] = useState<"morning" | "evening">("morning");

  const { data: routines, isLoading } = useListRoutines({ query: { queryKey: getListRoutinesQueryKey() } });
  const createMutation = useCreateRoutine();
  const deleteMutation = useDeleteRoutine();
  const updateMutation = useUpdateRoutine();
  const generateMutation = useGenerateRoutine();

  const invalidate = () => qc.invalidateQueries({ queryKey: getListRoutinesQueryKey() });

  const handleCreate = () => {
    if (!newName.trim()) return;
    createMutation.mutate(
      { data: { name: newName, timeOfDay: newTime, steps: [] } },
      { onSuccess: () => { invalidate(); setShowCreate(false); setNewName(""); } }
    );
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, { onSuccess: invalidate });
  };

  const handleToggle = (id: number, active: boolean) => {
    updateMutation.mutate({ id, data: { isActive: active } }, { onSuccess: invalidate });
  };

  const handleGenerate = () => {
    generateMutation.mutate(undefined, { onSuccess: invalidate });
  };

  const morning = (routines ?? []).filter(r => r.timeOfDay === "morning");
  const evening = (routines ?? []).filter(r => r.timeOfDay === "evening");
  const other = (routines ?? []).filter(r => r.timeOfDay !== "morning" && r.timeOfDay !== "evening");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Skincare routines</h1>
            <p className="text-sm text-muted-foreground mt-1">{(routines ?? []).length} routine{(routines ?? []).length !== 1 ? "s" : ""} saved</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline" size="sm" className="gap-2"
              onClick={handleGenerate}
              disabled={generateMutation.isPending}
              data-testid="button-generate-routine"
            >
              <Sparkles className="h-4 w-4" />
              {generateMutation.isPending ? "Generating..." : "Auto-generate"}
            </Button>
            <Button size="sm" className="gap-2" onClick={() => setShowCreate(true)} data-testid="button-create-routine">
              <Plus className="h-4 w-4" /> New routine
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : (routines ?? []).length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-2xl">
            <Sun className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-foreground font-medium mb-1">No routines yet</p>
            <p className="text-sm text-muted-foreground mb-6">Auto-generate a routine based on your skin analysis, or create one manually.</p>
            <div className="flex justify-center gap-3">
              <Button className="gap-2" onClick={handleGenerate} disabled={generateMutation.isPending}>
                <Sparkles className="h-4 w-4" /> Auto-generate routine
              </Button>
              <Button variant="outline" className="gap-2" onClick={() => setShowCreate(true)}>
                <Plus className="h-4 w-4" /> Create manually
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {morning.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                  <Sun className="h-4 w-4 text-primary" /> Morning
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {morning.map(r => <RoutineCard key={r.id} routine={r} onDelete={handleDelete} onToggle={handleToggle} />)}
                </div>
              </div>
            )}
            {evening.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                  <Moon className="h-4 w-4 text-primary" /> Evening
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {evening.map(r => <RoutineCard key={r.id} routine={r} onDelete={handleDelete} onToggle={handleToggle} />)}
                </div>
              </div>
            )}
            {other.length > 0 && (
              <div className="grid md:grid-cols-2 gap-4">
                {other.map(r => <RoutineCard key={r.id} routine={r} onDelete={handleDelete} onToggle={handleToggle} />)}
              </div>
            )}
          </div>
        )}
      </main>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create new routine</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="routine-name">Routine name</Label>
              <Input
                id="routine-name"
                placeholder="e.g. Morning Glow Routine"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                data-testid="input-routine-name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Time of day</Label>
              <div className="flex gap-2">
                {(["morning", "evening"] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setNewTime(t)}
                    className={`flex-1 py-2 rounded-lg border text-sm capitalize font-medium transition-all ${
                      newTime === t ? "border-primary bg-primary/8 text-primary" : "border-border text-foreground hover:border-primary/40"
                    }`}
                  >
                    {t === "morning" ? "Morning" : "Evening"}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!newName.trim() || createMutation.isPending} data-testid="button-save-routine">
              {createMutation.isPending ? "Creating..." : "Create routine"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
