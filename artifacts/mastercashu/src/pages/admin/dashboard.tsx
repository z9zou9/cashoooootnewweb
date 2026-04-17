import { motion } from "framer-motion";
import { Shield, Users, DollarSign, Activity, AlertTriangle, TrendingUp } from "lucide-react";
import { useGetAdminStats, useGetRevenueChart, useGetUserGrowthChart } from "@workspace/api-client-react";
import {
  PopPanel,
  PopStatTile,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats({
    query: { enabled: true, queryKey: ["admin-stats"] } as any,
  });
  const { data: revenueData, isLoading: revLoading } = useGetRevenueChart(
    { period: "30d" },
    { query: { enabled: true, queryKey: ["admin-revenue-30d"] } as any },
  );
  const { data: userGrowthData, isLoading: growthLoading } = useGetUserGrowthChart(
    { period: "30d" },
    { query: { enabled: true, queryKey: ["admin-user-growth-30d"] } as any },
  );

  const isLoading = statsLoading || revLoading || growthLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-white border-4 border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 rounded-2xl bg-white border-4 border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] animate-pulse" />
          <div className="h-96 rounded-2xl bg-white border-4 border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8"
    >
      <motion.div variants={popItemVariants}>
        <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Overview">
          <Shield className="h-9 w-9 text-[#FF5A5F]" /> Admin
        </PopHeading>
        <p className="text-[#1A1A1A]/70 font-semibold mt-2">
          Platform performance and key metrics.
        </p>
      </motion.div>

      <motion.div
        variants={popContainerVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <motion.div variants={popItemVariants}>
          <PopStatTile
            label="Total Revenue"
            value={`$${stats?.totalRevenue?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || "0.00"}`}
            sublabel={`+${stats?.revenueToday || 0} today`}
            icon={<DollarSign className="h-5 w-5" />}
            color="mint"
            rotate={-1}
          />
        </motion.div>
        <motion.div variants={popItemVariants}>
          <PopStatTile
            label="Total Users"
            value={(stats?.totalUsers || 0).toLocaleString()}
            sublabel={`+${stats?.newUsersToday || 0} today • ${stats?.activeUsers || 0} active`}
            icon={<Users className="h-5 w-5" />}
            color="cobalt"
            rotate={1}
          />
        </motion.div>
        <motion.div variants={popItemVariants}>
          <PopStatTile
            label="Conversions"
            value={(stats?.totalConversions || 0).toLocaleString()}
            sublabel={`${stats?.conversionRate || 0}% conversion rate`}
            icon={<Activity className="h-5 w-5" />}
            color="yellow"
            rotate={-1}
          />
        </motion.div>
        <motion.div variants={popItemVariants}>
          <PopStatTile
            label="Pending Withdrawals"
            value={stats?.pendingWithdrawals || 0}
            sublabel={`$${stats?.pendingWithdrawalsAmount?.toLocaleString() || 0} total pending`}
            icon={<AlertTriangle className="h-5 w-5" />}
            color="coral"
            rotate={1}
          />
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={popItemVariants}>
          <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
            <h3 className="font-black uppercase tracking-tight text-lg mb-6 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#00D1B2]" /> Revenue (30 Days)
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00D1B2" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#00D1B2" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A20" vertical={false} />
                  <XAxis dataKey="date" stroke="#1A1A1A" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#1A1A1A"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#FFFDF7",
                      border: "3px solid #1A1A1A",
                      borderRadius: "12px",
                      boxShadow: "4px 4px 0 0 rgba(0,0,0,1)",
                      fontWeight: 700,
                    }}
                    itemStyle={{ color: "#00D1B2" }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#00D1B2" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PopPanel>
        </motion.div>

        <motion.div variants={popItemVariants}>
          <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
            <h3 className="font-black uppercase tracking-tight text-lg mb-6 flex items-center gap-2">
              <Users className="h-5 w-5 text-[#118AB2]" /> User Growth (30 Days)
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userGrowthData || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#118AB2" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#118AB2" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1A1A1A20" vertical={false} />
                  <XAxis dataKey="date" stroke="#1A1A1A" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#1A1A1A" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: "#FFFDF7",
                      border: "3px solid #1A1A1A",
                      borderRadius: "12px",
                      boxShadow: "4px 4px 0 0 rgba(0,0,0,1)",
                      fontWeight: 700,
                    }}
                    itemStyle={{ color: "#118AB2" }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#118AB2" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PopPanel>
        </motion.div>
      </div>
    </motion.div>
  );
}
