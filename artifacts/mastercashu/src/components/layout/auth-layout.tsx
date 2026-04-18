import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import {
  LayoutDashboard,
  Wallet,
  Gamepad2,
  ListTodo,
  Gift,
  Trophy,
  Users,
  Shield,
  LogOut,
  Bell,
  Coins,
  Menu,
  X,
  Activity,
  Radio,
  Flame,
  User as UserIcon,
} from "lucide-react";
import { useGetWallet } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { POP_COLORS, type PopColor } from "@/components/playful/primitives";

type NavLink = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; color: PopColor };

const userLinks: NavLink[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, color: "coral" },
  { href: "/earn", label: "Earn Coins", icon: Gamepad2, color: "mint" },
  { href: "/tasks", label: "Tasks", icon: ListTodo, color: "yellow" },
  { href: "/surveys", label: "Surveys", icon: Activity, color: "cobalt" },
  { href: "/streak", label: "Daily Streak", icon: Flame, color: "coral" },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy, color: "yellow" },
  { href: "/referrals", label: "Referrals", icon: Users, color: "mint" },
  { href: "/withdraw", label: "Withdraw", icon: Wallet, color: "cobalt" },
];

const adminLinks: NavLink[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, color: "coral" },
  { href: "/admin/users", label: "Users", icon: Users, color: "mint" },
  { href: "/admin/offerwalls", label: "Offerwalls", icon: Gamepad2, color: "yellow" },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: Wallet, color: "cobalt" },
  { href: "/admin/conversions", label: "Conversions", icon: Activity, color: "coral" },
  { href: "/admin/live-offers", label: "Live Offers", icon: Radio, color: "coral" },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Gift, color: "mint" },
  { href: "/admin/notifications", label: "Notifications", icon: Bell, color: "yellow" },
];

const popBg: Record<PopColor, string> = {
  coral: "bg-[#FF5A5F]",
  mint: "bg-[#00D1B2]",
  yellow: "bg-[#FFD166]",
  cobalt: "bg-[#118AB2]",
  cream: "bg-[#FFFDF7]",
  white: "bg-white",
  ink: "bg-[#1A1A1A]",
};

const popText: Record<PopColor, string> = {
  coral: "text-white",
  mint: "text-[#1A1A1A]",
  yellow: "text-[#1A1A1A]",
  cobalt: "text-white",
  cream: "text-[#1A1A1A]",
  white: "text-[#1A1A1A]",
  ink: "text-white",
};

export function AuthLayout({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const { data: wallet } = useGetWallet({ query: { enabled: !!user, queryKey: ["wallet"] } as any });
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = admin ? adminLinks : userLinks;

  const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex flex-col h-full bg-[#FFFDF7]">
      <div className="p-6 border-b-4 border-black">
        <Link href={admin ? "/admin" : "/dashboard"} onClick={onNavigate}>
          <div className="flex items-center gap-3 cursor-pointer">
            <div
              className={cn(
                "w-11 h-11 rounded-full border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]",
                admin ? "bg-[#FF5A5F]" : "bg-[#FFD166]",
              )}
            >
              {admin ? <Shield className="h-5 w-5 text-white" /> : <Coins className="h-5 w-5 text-[#1A1A1A]" />}
            </div>
            <span className="text-xl font-black tracking-tight text-[#1A1A1A]">
              {admin ? "AdminCashu" : "MasterCashu"}
            </span>
          </div>
        </Link>
      </div>

      <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const isActive = location === link.href;
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} onClick={onNavigate}>
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold cursor-pointer border-[3px] transition-all",
                  isActive
                    ? cn(popBg[link.color], popText[link.color], "border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]")
                    : "border-transparent text-[#1A1A1A] hover:bg-white hover:border-black hover:shadow-[3px_3px_0_0_rgba(0,0,0,1)]",
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{link.label}</span>
              </motion.div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t-4 border-black space-y-2">
        {user?.role === "admin" && (
          <Link href={admin ? "/dashboard" : "/admin"} onClick={onNavigate}>
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-[#1A1A1A] hover:bg-[#FFD166] border-[3px] border-transparent hover:border-black transition-all cursor-pointer">
              {admin ? <LayoutDashboard className="h-5 w-5" /> : <Shield className="h-5 w-5" />}
              <span>{admin ? "User Dashboard" : "Admin Panel"}</span>
            </div>
          </Link>
        )}
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-white bg-[#1A1A1A] border-[3px] border-black hover:bg-[#FF5A5F] transition-all cursor-pointer"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FFFDF7] font-[Outfit,sans-serif] text-[#1A1A1A]">
      {/* Decorative background */}
      <div
        className="fixed inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(${POP_COLORS.ink} 1.5px, transparent 1.5px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 border-r-4 border-black z-30 relative">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 left-0 bottom-0 w-72 z-50 lg:hidden border-r-4 border-black"
            >
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Topbar */}
        <header className="h-20 bg-[#FFFDF7] border-b-4 border-black flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-11 h-11 rounded-xl bg-[#FFD166] border-[3px] border-black flex items-center justify-center shadow-[3px_3px_0_0_rgba(0,0,0,1)]"
            >
              <Menu className="h-5 w-5 text-[#1A1A1A]" />
            </button>
            <h2 className="hidden md:block text-xl font-black uppercase tracking-tight">
              {admin ? "Control Center" : `Hey, ${user?.username || "Player"}!`}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {!admin && (
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-full bg-[#FFD166] border-[3px] border-black shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                <Coins className="h-4 w-4 text-[#1A1A1A]" />
                <span className="font-black text-[#1A1A1A]">
                  {wallet?.coinBalance?.toLocaleString() || "0"}
                </span>
                <div className="w-px h-4 bg-black/30" />
                <span className="font-bold text-[#1A1A1A] text-sm">
                  ${wallet?.usdBalance?.toFixed(2) || "0.00"}
                </span>
              </div>
            )}

            <Link href="/notifications">
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="relative w-11 h-11 rounded-xl bg-white border-[3px] border-black flex items-center justify-center shadow-[3px_3px_0_0_rgba(0,0,0,1)] cursor-pointer"
              >
                <Bell className="h-5 w-5 text-[#1A1A1A]" />
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#FF5A5F] border-2 border-black" />
              </motion.div>
            </Link>

            <Link href="/profile">
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="w-11 h-11 rounded-full bg-[#00D1B2] border-[3px] border-black flex items-center justify-center font-black text-[#1A1A1A] shadow-[3px_3px_0_0_rgba(0,0,0,1)] cursor-pointer"
              >
                {user?.username?.slice(0, 2).toUpperCase() || <UserIcon className="h-5 w-5" />}
              </motion.div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto pb-24 lg:pb-8">{children}</main>

        {/* Mobile Bottom Nav */}
        {!admin && (
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FFFDF7] border-t-4 border-black py-2 px-2">
            <div className="flex items-center justify-around gap-2">
              {[
                { href: "/dashboard", icon: LayoutDashboard, color: "coral" as PopColor },
                { href: "/earn", icon: Gamepad2, color: "mint" as PopColor },
                { href: "/streak", icon: Flame, color: "yellow" as PopColor },
                { href: "/withdraw", icon: Wallet, color: "cobalt" as PopColor },
              ].map((link) => {
                const isActive = location === link.href;
                const Icon = link.icon;
                return (
                  <Link key={link.href} href={link.href}>
                    <motion.div
                      whileTap={{ scale: 0.9 }}
                      className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center border-[3px] border-black",
                        isActive
                          ? cn(popBg[link.color], popText[link.color], "shadow-[3px_3px_0_0_rgba(0,0,0,1)]")
                          : "bg-white text-[#1A1A1A]",
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
