import { useLocation, Redirect } from "wouter";
import { useAuth } from "@/contexts/AuthContext";

export function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) return null;
  if (!token) return <Redirect to={`/login?redirect=${encodeURIComponent(location)}`} />;
  return <>{children}</>;
}
