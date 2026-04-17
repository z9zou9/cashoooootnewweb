import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Wallet,
  Gamepad2,
  ListTodo,
  Gift,
  Trophy,
  Users,
  Settings,
  Shield,
  LogOut,
  Bell,
  Coins,
  Menu,
  Activity,
  Flame,
} from "lucide-react";
import { useGetWallet } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function AuthLayout({ children, admin = false }: { children: React.ReactNode, admin?: boolean }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const { data: wallet } = useGetWallet();

  const userLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/earn", label: "Earn Coins", icon: Gamepad2 },
    { href: "/tasks", label: "Tasks", icon: ListTodo },
    { href: "/surveys", label: "Surveys", icon: Activity },
    { href: "/streak", label: "Daily Streak", icon: Flame },
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
    { href: "/referrals", label: "Referrals", icon: Users },
    { href: "/withdraw", label: "Withdraw", icon: Wallet },
  ];

  const adminLinks = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/offerwalls", label: "Offerwalls", icon: Gamepad2 },
    { href: "/admin/withdrawals", label: "Withdrawals", icon: Wallet },
    { href: "/admin/conversions", label: "Conversions", icon: Activity },
    { href: "/admin/promo-codes", label: "Promo Codes", icon: Gift },
  ];

  const links = admin ? adminLinks : userLinks;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <Link href={admin ? "/admin" : "/dashboard"} className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20">
            {admin ? <Shield className="h-4 w-4 text-white" /> : <Coins className="h-5 w-5 text-white" />}
          </div>
          <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
            {admin ? "AdminCashu" : "MasterCashu"}
          </span>
        </Link>
      </div>

      <div className="flex-1 px-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const isActive = location === link.href;
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/20 shadow-[inset_0_0_20px_rgba(124,58,237,0.1)]"
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}
              >
                <link.icon className={cn("h-4 w-4", isActive && "text-primary")} />
                {link.label}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 mt-auto border-t border-white/5">
        <Link href={admin ? "/dashboard" : "/admin"}>
          {user?.role === "admin" && (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-white/5 hover:text-white transition-all cursor-pointer mb-2">
              {admin ? <LayoutDashboard className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
              {admin ? "User Dashboard" : "Admin Panel"}
            </div>
          )}
        </Link>
        <div
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive/80 hover:bg-destructive/10 hover:text-destructive transition-all cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#050508] selection:bg-primary/30">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 border-r border-white/5 bg-background/50 backdrop-blur-xl">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 border-b border-white/5 bg-background/50 backdrop-blur-xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4 lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-muted-foreground">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 bg-background/95 border-r-white/10">
                <SidebarContent />
              </SheetContent>
            </Sheet>
          </div>

          <div className="flex-1 flex justify-end items-center gap-4 lg:gap-6">
            {!admin && (
              <div className="hidden sm:flex items-center gap-4 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-yellow-500" />
                  <span className="font-semibold text-yellow-500">
                    {wallet?.coinBalance?.toLocaleString() || "0"}
                  </span>
                </div>
                <div className="w-px h-4 bg-white/10" />
                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                  ${wallet?.usdBalance?.toFixed(2) || "0.00"}
                </div>
              </div>
            )}

            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-white">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_rgba(124,58,237,0.8)]" />
              </Button>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9 border border-white/10">
                    <AvatarImage src={user?.avatar || ""} />
                    <AvatarFallback className="bg-primary/20 text-primary">
                      {user?.username?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-background/95 backdrop-blur-xl border-white/10">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.username}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem asChild className="cursor-pointer hover:bg-white/5 focus:bg-white/5">
                  <Link href="/profile" className="w-full flex items-center">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      {!admin && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-white/5 bg-background/80 backdrop-blur-xl flex items-center justify-around px-2 z-50">
          {[
            { href: "/dashboard", icon: LayoutDashboard },
            { href: "/earn", icon: Gamepad2 },
            { href: "/tasks", icon: ListTodo },
            { href: "/withdraw", icon: Wallet },
          ].map((link) => {
            const isActive = location === link.href;
            return (
              <Link key={link.href} href={link.href}>
                <div className={cn(
                  "p-3 rounded-xl transition-all",
                  isActive ? "bg-primary/20 text-primary" : "text-muted-foreground"
                )}>
                  <link.icon className="h-5 w-5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
