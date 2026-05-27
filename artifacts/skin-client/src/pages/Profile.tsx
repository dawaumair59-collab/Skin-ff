import { useGetMyProfile, useUpdateMyProfile, getGetMyProfileQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "wouter";
import { FlaskConical, User, Mail, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

const schema = z.object({
  fullName: z.string().min(2, "Name is required"),
  age: z.coerce.number().int().min(13).max(120).optional(),
});

type FormValues = z.infer<typeof schema>;

export default function Profile() {
  const qc = useQueryClient();
  const { setUser, logout } = useAuth();
  const [saved, setSaved] = useState(false);

  const { data: profile, isLoading } = useGetMyProfile({ query: { queryKey: getGetMyProfileQueryKey() } });
  const updateMutation = useUpdateMyProfile();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: { fullName: profile?.fullName ?? "", age: profile?.age ?? undefined },
  });

  const onSubmit = (values: FormValues) => {
    updateMutation.mutate(
      { data: { fullName: values.fullName, ...(values.age ? { age: values.age } : {}) } },
      {
        onSuccess: (updated) => {
          qc.invalidateQueries({ queryKey: getGetMyProfileQueryKey() });
          setUser(updated as any);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        },
      }
    );
  };

  const initials = profile?.fullName?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() ?? "U";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <Skeleton className="h-24 w-24 rounded-full" />
          <Skeleton className="h-48 rounded-xl" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarFallback className="text-2xl bg-primary/12 text-primary font-semibold font-serif">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="text-profile-name">{profile?.fullName}</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
              <Mail className="h-3.5 w-3.5" /> {profile?.email}
            </p>
            {profile?.createdAt && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                <Calendar className="h-3 w-3" /> Member since {format(new Date(profile.createdAt), "MMM yyyy")}
              </p>
            )}
          </div>
        </div>

        {/* Skin profile */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-primary" /> Skin profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile?.skinType ? (
              <>
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Skin type</p>
                  <Badge variant="secondary" className="capitalize font-medium">{profile.skinType}</Badge>
                </div>
                {(profile.skinConcerns ?? []).length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Concerns</p>
                    <div className="flex flex-wrap gap-2">
                      {profile.skinConcerns!.map(c => (
                        <Badge key={c} variant="outline" className="capitalize">{c}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                <Link to="/quiz">
                  <Button variant="outline" size="sm" className="gap-2 mt-1">
                    <FlaskConical className="h-3 w-3" /> Retake quiz
                  </Button>
                </Link>
              </>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-3">Take the quiz to build your skin profile</p>
                <Link to="/quiz">
                  <Button size="sm" className="gap-2">
                    <FlaskConical className="h-3 w-3" /> Take quiz
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit profile */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <User className="h-4 w-4 text-primary" /> Account details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full name</FormLabel>
                      <FormControl>
                        <Input data-testid="input-full-name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age (optional)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Your age" data-testid="input-age" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex items-center gap-3 pt-1">
                  <Button type="submit" size="sm" disabled={updateMutation.isPending} data-testid="button-save-profile">
                    {updateMutation.isPending ? "Saving..." : saved ? "Saved!" : "Save changes"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="border-t border-border pt-4">
          <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/8" onClick={logout} data-testid="button-logout">
            Sign out
          </Button>
        </div>
      </main>
    </div>
  );
}
