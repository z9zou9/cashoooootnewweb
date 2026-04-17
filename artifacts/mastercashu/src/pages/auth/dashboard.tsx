import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  Wallet,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Target,
  Trophy,
  Flame,
  Zap,
  Users
} from "lucide-react";
import { 
  useGetDashboardSummary, 
  useGetRecentActivity,
  useGetWallet 
} from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary({ query: { enabled: true } });
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity({ query: { enabled: true } });
  const { data: wallet, isLoading: walletLoading } = useGetWallet({ query: { enabled: true } });

  const isLoading = summaryLoading || activityLoading || walletLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-xl bg-white/5" />
          <Skeleton className="h-32 rounded-xl bg-white/5" />
          <Skeleton className="h-32 rounded-xl bg-white/5" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-96 rounded-xl bg-white/5" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 rounded-xl bg-white/5" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Header Overview */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back. Here's your earning summary.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/earn">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_-5px] shadow-primary/50">
              <Zap className="mr-2 h-4 w-4" /> Earn Now
            </Button>
          </Link>
          <Link href="/withdraw">
            <Button variant="outline" className="border-white/10 hover:bg-white/5">
              <Wallet className="mr-2 h-4 w-4" /> Withdraw
            </Button>
          </Link>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="p-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Available Balance</p>
              <h3 className="text-3xl font-bold mt-1 text-white flex items-center gap-2">
                {wallet?.coinBalance?.toLocaleString() || 0} <span className="text-lg text-muted-foreground font-normal">Coins</span>
              </h3>
            </div>
            <div className="p-2.5 bg-primary/20 rounded-lg text-primary">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-emerald-400 font-medium">~ ${wallet?.usdBalance?.toFixed(2) || "0.00"}</span>
            <span className="text-muted-foreground">USD Value</span>
          </div>
        </GlassCard>

        <GlassCard className="p-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Today's Earnings</p>
              <h3 className="text-3xl font-bold mt-1 text-white">
                {summary?.todayEarned?.toLocaleString() || 0}
              </h3>
            </div>
            <div className="p-2.5 bg-secondary/20 rounded-lg text-secondary">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Weekly: {summary?.weekEarned?.toLocaleString() || 0}</span>
          </div>
        </GlassCard>

        <GlassCard className="p-6 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
              <h3 className="text-3xl font-bold mt-1 text-white flex items-center gap-2">
                {summary?.streak || 0} <span className="text-lg text-muted-foreground font-normal">Days</span>
              </h3>
            </div>
            <div className="p-2.5 bg-orange-500/20 rounded-lg text-orange-500">
              <Flame className="h-5 w-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            {summary?.canCheckinToday ? (
              <Link href="/streak" className="text-orange-400 hover:text-orange-300 font-medium flex items-center">
                Claim today's reward <ArrowUpRight className="h-3 w-3 ml-1" />
              </Link>
            ) : (
              <span className="text-muted-foreground">Checked in today</span>
            )}
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Level Progress */}
          <GlassCard className="p-6">
            <div className="flex justify-between items-end mb-4">
              <div>
                <h3 className="font-semibold flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" /> 
                  Level {summary?.level || 1}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {summary?.xpToNext || 0} XP needed for next level
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-white">{summary?.xp || 0}</span>
                <span className="text-muted-foreground text-sm ml-1">XP</span>
              </div>
            </div>
            
            {/* Progress Bar placeholder since we need to calc percentage */}
            <div className="relative h-3 bg-white/5 rounded-full overflow-hidden">
              <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-secondary w-[45%]" />
            </div>
          </GlassCard>

          {/* Recent Activity */}
          <GlassCard className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-semibold text-lg">Recent Activity</h3>
              <Link href="/transactions">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-white">
                  View All
                </Button>
              </Link>
            </div>
            
            <div className="space-y-4">
              {activity && activity.length > 0 ? (
                activity.slice(0,5).map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        item.type === 'earn' ? 'bg-emerald-500/20 text-emerald-500' :
                        item.type === 'withdrawal' ? 'bg-rose-500/20 text-rose-500' :
                        'bg-blue-500/20 text-blue-500'
                      }`}>
                        {item.type === 'earn' ? <Target className="h-4 w-4" /> :
                         item.type === 'withdrawal' ? <Wallet className="h-4 w-4" /> :
                         <Clock className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-white">{item.description}</p>
                        <p className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className={`font-mono font-medium ${
                      item.type === 'withdrawal' ? 'text-rose-400' : 'text-emerald-400'
                    }`}>
                      {item.type === 'withdrawal' ? '-' : '+'}{item.coinAmount}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-8 w-8 mx-auto mb-3 opacity-20" />
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Sidebar widgets */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <GlassCard className="p-6">
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/earn">
                <div className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer group">
                  <Target className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-medium">Offerwalls</span>
                </div>
              </Link>
              <Link href="/surveys">
                <div className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer group">
                  <Activity className="h-6 w-6 text-secondary group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-medium">Surveys</span>
                </div>
              </Link>
              <Link href="/referrals">
                <div className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer group">
                  <Users className="h-6 w-6 text-accent group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-medium">Refer Friends</span>
                </div>
              </Link>
              <Link href="/leaderboard">
                <div className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer group">
                  <Trophy className="h-6 w-6 text-yellow-500 group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-medium">Leaderboard</span>
                </div>
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

// Ensure Activity icon is available since it wasn't imported from lucide-react above
import { Activity } from "lucide-react";
