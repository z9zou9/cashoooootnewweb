import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";

import { PublicLayout } from "@/components/layout/public-layout";
import { AuthLayout } from "@/components/layout/auth-layout";

import Home from "@/pages/public/home";
import Login from "@/pages/public/login";
import Register from "@/pages/public/register";
import Leaderboard from "@/pages/public/leaderboard";

import Dashboard from "@/pages/auth/dashboard";
import Earn from "@/pages/auth/earn";
import Surveys from "@/pages/auth/surveys";
import Tasks from "@/pages/auth/tasks";
import Withdraw from "@/pages/auth/withdraw";
import Transactions from "@/pages/auth/transactions";
import Referrals from "@/pages/auth/referrals";
import Streak from "@/pages/auth/streak";
import Notifications from "@/pages/auth/notifications";
import Profile from "@/pages/auth/profile";
import Support from "@/pages/auth/support";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminOfferwalls from "@/pages/admin/offerwalls";
import AdminWithdrawals from "@/pages/admin/withdrawals";
import AdminConversions from "@/pages/admin/conversions";
import AdminLiveOffers from "@/pages/admin/live-offers";
import AdminPromoCodes from "@/pages/admin/promo-codes";
import AdminNotifications from "@/pages/admin/notifications";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, adminOnly = false }: { component: any, adminOnly?: boolean }) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-primary">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (adminOnly && user?.role !== "admin") {
    return <Redirect to="/dashboard" />;
  }

  return (
    <AuthLayout admin={adminOnly}>
      <Component />
    </AuthLayout>
  );
}

function PublicRoute({ component: Component }: { component: any }) {
  return (
    <PublicLayout>
      <Component />
    </PublicLayout>
  );
}

function AuthPages({ component: Component }: { component: any }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-primary">Loading...</div>;
  }

  if (isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }

  return (
    <PublicLayout>
      <Component />
    </PublicLayout>
  );
}

function BareAuthPages({ component: Component }: { component: any }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#FFFDF7] text-[#1A1A1A]">Loading...</div>;
  }
  if (isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/login" component={() => <BareAuthPages component={Login} />} />
      <Route path="/register" component={() => <BareAuthPages component={Register} />} />

      {/* Protected User Routes */}
      <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/earn" component={() => <ProtectedRoute component={Earn} />} />
      <Route path="/surveys" component={() => <ProtectedRoute component={Surveys} />} />
      <Route path="/tasks" component={() => <ProtectedRoute component={Tasks} />} />
      <Route path="/withdraw" component={() => <ProtectedRoute component={Withdraw} />} />
      <Route path="/transactions" component={() => <ProtectedRoute component={Transactions} />} />
      <Route path="/referrals" component={() => <ProtectedRoute component={Referrals} />} />
      <Route path="/streak" component={() => <ProtectedRoute component={Streak} />} />
      <Route path="/notifications" component={() => <ProtectedRoute component={Notifications} />} />
      <Route path="/profile" component={() => <ProtectedRoute component={Profile} />} />
      <Route path="/support" component={() => <ProtectedRoute component={Support} />} />

      {/* Protected Admin Routes */}
      <Route path="/admin" component={() => <ProtectedRoute component={AdminDashboard} adminOnly />} />
      <Route path="/admin/users" component={() => <ProtectedRoute component={AdminUsers} adminOnly />} />
      <Route path="/admin/offerwalls" component={() => <ProtectedRoute component={AdminOfferwalls} adminOnly />} />
      <Route path="/admin/withdrawals" component={() => <ProtectedRoute component={AdminWithdrawals} adminOnly />} />
      <Route path="/admin/conversions" component={() => <ProtectedRoute component={AdminConversions} adminOnly />} />
      <Route path="/admin/live-offers" component={() => <ProtectedRoute component={AdminLiveOffers} adminOnly />} />
      <Route path="/admin/promo-codes" component={() => <ProtectedRoute component={AdminPromoCodes} adminOnly />} />
      <Route path="/admin/notifications" component={() => <ProtectedRoute component={AdminNotifications} adminOnly />} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AuthProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </WouterRouter>
    </QueryClientProvider>
  );
}

export default App;
