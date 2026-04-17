import { Shield, Users, DollarSign, Activity, AlertTriangle, TrendingUp } from "lucide-react";
import { useGetAdminStats, useGetRevenueChart, useGetUserGrowthChart } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats({ query: { enabled: true } });
  const { data: revenueData, isLoading: revLoading } = useGetRevenueChart({ period: "30d" }, { query: { enabled: true } });
  const { data: userGrowthData, isLoading: growthLoading } = useGetUserGrowthChart({ period: "30d" }, { query: { enabled: true } });

  const isLoading = statsLoading || revLoading || growthLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-xl bg-white/5" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96 rounded-xl bg-white/5" />
          <Skeleton className="h-96 rounded-xl bg-white/5" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" /> Admin Overview
        </h1>
        <p className="text-muted-foreground mt-1">Platform performance and key metrics.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard className="p-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              <h3 className="text-2xl font-bold mt-1 text-emerald-400">
                ${stats?.totalRevenue?.toLocaleString(undefined, {minimumFractionDigits: 2}) || "0.00"}
              </h3>
            </div>
            <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-500">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-4">
            <span className="text-emerald-400">+{stats?.revenueToday || 0}</span> today
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Users</p>
              <h3 className="text-2xl font-bold mt-1 text-white">
                {stats?.totalUsers?.toLocaleString() || 0}
              </h3>
            </div>
            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-500">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-4">
            <span className="text-emerald-400">+{stats?.newUsersToday || 0}</span> today • {stats?.activeUsers || 0} active
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Conversions</p>
              <h3 className="text-2xl font-bold mt-1 text-white">
                {stats?.totalConversions?.toLocaleString() || 0}
              </h3>
            </div>
            <div className="p-2 bg-primary/20 rounded-lg text-primary">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-4">
            <span className="text-primary">{stats?.conversionRate || 0}%</span> conversion rate
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Withdrawals</p>
              <h3 className="text-2xl font-bold mt-1 text-amber-400">
                {stats?.pendingWithdrawals || 0}
              </h3>
            </div>
            <div className="p-2 bg-amber-500/20 rounded-lg text-amber-500">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-4">
            ${stats?.pendingWithdrawalsAmount?.toLocaleString() || 0} total amount pending
          </div>
        </GlassCard>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-400" /> Revenue (30 Days)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartAxis />
                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0a0a12', borderColor: '#ffffff1a', borderRadius: '8px' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area type="monotone" dataKey="value" stroke="#10b981" fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-400" /> User Growth (30 Days)
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={userGrowthData || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartAxis />
                <XAxis dataKey="date" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#0a0a12', borderColor: '#ffffff1a', borderRadius: '8px' }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function CartAxis() {
  return <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />;
}
