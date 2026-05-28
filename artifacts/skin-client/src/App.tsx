import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { PrivateRoute } from "@/components/PrivateRoute";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Quiz from "@/pages/Quiz";
import Dashboard from "@/pages/Dashboard";
import Shop from "@/pages/Shop";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Orders from "@/pages/Orders";
import Routines from "@/pages/Routines";
import Consultations from "@/pages/Consultations";
import Progress from "@/pages/Progress";
import Profile from "@/pages/Profile";
import Admin from "@/pages/Admin";
import Kits from "@/pages/Kits";
import KitDetail from "@/pages/KitDetail";
import ForgotPassword from "@/pages/ForgotPassword";
import SkinTest from "@/pages/SkinTest";
import SkinTestResult from "@/pages/SkinTestResult";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 30,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/quiz">
        <PrivateRoute><Quiz /></PrivateRoute>
      </Route>
      <Route path="/dashboard">
        <PrivateRoute><Dashboard /></PrivateRoute>
      </Route>
      <Route path="/shop">
        <PrivateRoute><Shop /></PrivateRoute>
      </Route>
      <Route path="/cart">
        <PrivateRoute><Cart /></PrivateRoute>
      </Route>
      <Route path="/orders">
        <PrivateRoute><Orders /></PrivateRoute>
      </Route>
      <Route path="/products/:id">
        {() => (
          <PrivateRoute><ProductDetail /></PrivateRoute>
        )}
      </Route>
      <Route path="/products">
        <PrivateRoute><Products /></PrivateRoute>
      </Route>
      <Route path="/kits/:id">
        {() => (
          <PrivateRoute><KitDetail /></PrivateRoute>
        )}
      </Route>
      <Route path="/kits">
        <PrivateRoute><Kits /></PrivateRoute>
      </Route>
      <Route path="/routines">
        <PrivateRoute><Routines /></PrivateRoute>
      </Route>
      <Route path="/consultations">
        <PrivateRoute><Consultations /></PrivateRoute>
      </Route>
      <Route path="/progress">
        <PrivateRoute><Progress /></PrivateRoute>
      </Route>
      <Route path="/profile">
        <PrivateRoute><Profile /></PrivateRoute>
      </Route>
      <Route path="/admin">
        <PrivateRoute><Admin /></PrivateRoute>
      </Route>
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/skin-test/result" component={SkinTestResult} />
      <Route path="/skin-test" component={SkinTest} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
