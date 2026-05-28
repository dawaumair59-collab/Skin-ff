import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard, ShoppingBag, BookOpen, Calendar,
  TrendingUp, User, LogOut, Leaf, Menu, X, ShoppingCart, Package, ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/routines", label: "Routines", icon: BookOpen },
  { to: "/consultations", label: "Consultations", icon: Calendar },
  { to: "/progress", label: "Progress", icon: TrendingUp },
];

function CartBadge() {
  const { data: cart } = useGetCart({ query: { queryKey: getGetCartQueryKey(), staleTime: 1000 * 60 } });
  const count = (cart?.items ?? []).reduce((s, i) => s + i.quantity, 0);
  if (!count) return null;
  return (
    <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-[1rem] px-0.5 text-[10px] flex items-center justify-center bg-primary text-primary-foreground border-background border-2">
      {count > 9 ? "9+" : count}
    </Badge>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = user?.fullName?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() ?? "U";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 font-serif text-xl text-primary font-semibold tracking-tight">
            <Leaf className="h-5 w-5" />
            DermaCare
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`gap-2 text-sm font-medium transition-colors ${
                    location === to || (to === "/shop" && location.startsWith("/products"))
                      ? "text-primary bg-primary/8"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`nav-${label.toLowerCase()}`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Button>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* Cart icon */}
            <Link to="/cart">
              <Button variant="ghost" size="icon" className="relative" data-testid="nav-cart">
                <ShoppingCart className="h-5 w-5 text-muted-foreground" />
                <CartBadge />
              </Button>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 hidden md:flex" data-testid="nav-user-menu">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className="text-xs bg-primary/12 text-primary font-semibold">{initials}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{user?.fullName?.split(" ")[0]}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link to="/profile" className="flex items-center gap-2 cursor-pointer">
                    <User className="h-4 w-4" /> Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/orders" className="flex items-center gap-2 cursor-pointer">
                    <Package className="h-4 w-4" /> My orders
                  </Link>
                </DropdownMenuItem>
                {user?.role === "admin" && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="flex items-center gap-2 cursor-pointer">
                      <ShieldCheck className="h-4 w-4" /> Admin
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive gap-2 cursor-pointer" data-testid="nav-logout">
                  <LogOut className="h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost" size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(v => !v)}
              data-testid="nav-mobile-toggle"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-border/60 py-3 space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)}>
                <Button
                  variant="ghost" size="sm"
                  className={`w-full justify-start gap-3 ${location === to ? "text-primary bg-primary/8" : "text-muted-foreground"}`}
                >
                  <Icon className="h-4 w-4" />{label}
                </Button>
              </Link>
            ))}
            <Link to="/cart" onClick={() => setMobileOpen(false)}>
              <Button variant="ghost" size="sm" className={`w-full justify-start gap-3 ${location === "/cart" ? "text-primary bg-primary/8" : "text-muted-foreground"}`}>
                <ShoppingCart className="h-4 w-4" /> Cart
              </Button>
            </Link>
            <Link to="/orders" onClick={() => setMobileOpen(false)}>
              <Button variant="ghost" size="sm" className={`w-full justify-start gap-3 ${location === "/orders" ? "text-primary bg-primary/8" : "text-muted-foreground"}`}>
                <Package className="h-4 w-4" /> My orders
              </Button>
            </Link>
            <div className="border-t border-border/60 pt-2 mt-2">
              <Button variant="ghost" size="sm" className="w-full justify-start gap-3 text-destructive" onClick={logout}>
                <LogOut className="h-4 w-4" /> Sign out
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
