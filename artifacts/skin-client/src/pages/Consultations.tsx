import { useState } from "react";
import { useListConsultations, useBookConsultation, getListConsultationsQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { Calendar, Plus, Video, Clock, User, Stethoscope } from "lucide-react";
import { format, isPast } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const EXPERTS = [
  { name: "Dr. Sarah Chen", specialty: "Dermatologist" },
  { name: "Dr. Amara Osei", specialty: "Esthetician & Skincare Specialist" },
  { name: "Dr. James Patel", specialty: "Cosmetic Dermatologist" },
  { name: "Dr. Lena Müller", specialty: "Holistic Skin Health" },
];

const bookSchema = z.object({
  expertName: z.string().min(1, "Select an expert"),
  expertSpecialty: z.string().min(1),
  scheduledAt: z.string().min(1, "Select a date and time"),
  notes: z.string().optional(),
});

type BookFormValues = z.infer<typeof bookSchema>;

function statusColor(status: string) {
  if (status === "upcoming") return "default";
  if (status === "completed") return "secondary";
  return "outline";
}

export default function Consultations() {
  const qc = useQueryClient();
  const [showBook, setShowBook] = useState(false);
  const [selectedExpert, setSelectedExpert] = useState<typeof EXPERTS[0] | null>(null);

  const { data: consultations, isLoading } = useListConsultations({ query: { queryKey: getListConsultationsQueryKey() } });
  const bookMutation = useBookConsultation();

  const form = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: { expertName: "", expertSpecialty: "", scheduledAt: "", notes: "" },
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: getListConsultationsQueryKey() });

  const onSelectExpert = (expert: typeof EXPERTS[0]) => {
    setSelectedExpert(expert);
    form.setValue("expertName", expert.name);
    form.setValue("expertSpecialty", expert.specialty);
  };

  const onSubmit = (values: BookFormValues) => {
    bookMutation.mutate(
      { data: { ...values, scheduledAt: new Date(values.scheduledAt).toISOString() } },
      {
        onSuccess: () => {
          invalidate();
          setShowBook(false);
          form.reset();
          setSelectedExpert(null);
        },
      }
    );
  };

  const upcoming = (consultations ?? []).filter(c => c.status === "upcoming");
  const past = (consultations ?? []).filter(c => c.status !== "upcoming");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Expert consultations</h1>
            <p className="text-sm text-muted-foreground mt-1">Book time with a certified dermatologist or skin specialist</p>
          </div>
          <Button size="sm" className="gap-2 self-start" onClick={() => setShowBook(true)} data-testid="button-book-consultation">
            <Plus className="h-4 w-4" /> Book consultation
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : (consultations ?? []).length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-2xl">
            <Stethoscope className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-foreground font-medium mb-1">No consultations yet</p>
            <p className="text-sm text-muted-foreground mb-6">Book a session with a skin expert tailored to your concerns.</p>
            <Button className="gap-2" onClick={() => setShowBook(true)}>
              <Plus className="h-4 w-4" /> Book your first consultation
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {upcoming.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-foreground mb-3">Upcoming</h2>
                <div className="space-y-3">
                  {upcoming.map(c => (
                    <Card key={c.id} data-testid={`card-consultation-${c.id}`}>
                      <CardContent className="p-5 flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">{c.expertName}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{c.expertSpecialty}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {format(new Date(c.scheduledAt), "MMM d, yyyy 'at' h:mm a")}</span>
                            </div>
                            {c.notes && <p className="text-xs text-muted-foreground mt-2 italic">"{c.notes}"</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant={statusColor(c.status)}>{c.status}</Badge>
                          {c.meetingUrl && (
                            <a href={c.meetingUrl} target="_blank" rel="noopener noreferrer">
                              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                                <Video className="h-3 w-3" /> Join
                              </Button>
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
            {past.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-muted-foreground mb-3">Past</h2>
                <div className="space-y-3 opacity-70">
                  {past.map(c => (
                    <Card key={c.id}>
                      <CardContent className="p-5 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <User className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground text-sm">{c.expertName}</p>
                          <p className="text-xs text-muted-foreground">{c.expertSpecialty} · {format(new Date(c.scheduledAt), "MMM d, yyyy")}</p>
                        </div>
                        <Badge variant="secondary" className="text-xs">{c.status}</Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Dialog open={showBook} onOpenChange={setShowBook}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Book a consultation</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <Label>Choose an expert</Label>
                <div className="grid grid-cols-1 gap-2">
                  {EXPERTS.map(expert => (
                    <button
                      type="button"
                      key={expert.name}
                      onClick={() => onSelectExpert(expert)}
                      className={`text-left p-3 rounded-lg border-2 transition-all text-sm ${
                        selectedExpert?.name === expert.name
                          ? "border-primary bg-primary/6"
                          : "border-border hover:border-primary/40"
                      }`}
                      data-testid={`expert-${expert.name.replace(/\s/g, "-").toLowerCase()}`}
                    >
                      <p className="font-medium text-foreground">{expert.name}</p>
                      <p className="text-xs text-muted-foreground">{expert.specialty}</p>
                    </button>
                  ))}
                </div>
              </div>

              <FormField
                control={form.control}
                name="scheduledAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date & time</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" data-testid="input-scheduled-at" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Share what you'd like to discuss..."
                        className="resize-none"
                        rows={3}
                        data-testid="input-consultation-notes"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowBook(false)}>Cancel</Button>
                <Button type="submit" disabled={bookMutation.isPending || !selectedExpert} data-testid="button-confirm-booking">
                  {bookMutation.isPending ? "Booking..." : "Confirm booking"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
