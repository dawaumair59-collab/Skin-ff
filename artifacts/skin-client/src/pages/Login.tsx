import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useLoginUser } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Leaf, AlertCircle } from "lucide-react";
import { useState } from "react";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const [error, setError] = useState<string | null>(null);
  const loginMutation = useLoginUser();

  const params = new URLSearchParams(window.location.search);
  const redirect = params.get("redirect") || "/dashboard";

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: FormValues) => {
    setError(null);
    loginMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          login(data.token, { ...data.user, avatarUrl: data.user.avatarUrl ?? null, skinType: data.user.skinType ?? null, skinConcerns: data.user.skinConcerns ?? [], age: data.user.age ?? null, role: (data.user as any).role ?? "user" });
          setLocation(redirect);
        },
        onError: (err: any) => {
          setError(err?.data?.error ?? "Invalid email or password");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary/5 border-r border-border/60 flex-col justify-between p-12">
        <Link to="/" className="flex items-center gap-2 font-serif text-xl text-primary font-semibold">
          <Leaf className="h-5 w-5" /> DermaCare
        </Link>
        <div>
          <blockquote className="font-serif text-2xl text-foreground leading-relaxed mb-6">
            "Understanding my skin changed everything. DermaCare gave me a routine that actually works."
          </blockquote>
          <p className="text-sm text-muted-foreground">— Priya S., DermaCare member since 2025</p>
        </div>
        <p className="text-xs text-muted-foreground">Dermatologist-designed · Clinically validated</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-2 font-serif text-xl text-primary font-semibold mb-4">
            <Leaf className="h-5 w-5" /> DermaCare
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-foreground">Welcome back</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to your DermaCare account</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/8 border border-destructive/20 rounded-lg px-3 py-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="you@example.com" type="email" data-testid="input-email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input placeholder="••••••••" type="password" data-testid="input-password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={loginMutation.isPending} data-testid="button-submit">
                {loginMutation.isPending ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </Form>

          <p className="text-sm text-center text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/register" className="text-primary hover:underline font-medium" data-testid="link-register">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
