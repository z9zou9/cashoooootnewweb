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
  Users,
  Activity,
} from "lucide-react";
import {
  useGetDashboardSummary,
  useGetRecentActivity,
  useGetWallet,
} from "@workspace/api-client-react";
import {
  PopPanel,
  PopButton,
  PopBadge,
  PopStatTile,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";
import { LiveOfferTicker } from "@/components/playful/live-offer-ticker";

export default function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary({
    query: { enabled: true, queryKey: ["dashboard-summary"] } as any,
  });
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity({
    query: { enabled: true, queryKey: ["dashboard-recent-activity"] } as any,
  });
  const { data: wallet, isLoading: walletLoading } = useGetWallet({
    query: { enabled: true, queryKey: ["dashboard-wallet"] } as any,
  });

  const isLoading = summaryLoading || activityLoading || walletLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-white border-4 border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-96 rounded-2xl bg-white border-4 border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] animate-pulse" />
          </div>
          <div className="space-y-6">
            <div className="h-64 rounded-2xl bg-white border-4 border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const xp = summary?.xp || 0;
  const xpToNext = summary?.xpToNext || 0;
  const totalForLevel = xp + xpToNext;
  const progressPct = totalForLevel > 0 ? Math.min(100, Math.round((xp / totalForLevel) * 100)) : 0;

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8"
    >
      {/* Live offer ticker — what other users are earning right now */}
      <motion.div variants={popItemVariants}>
        <LiveOfferTicker />
      </motion.div>

      {/* Header Overview */}
      <motion.div
        variants={popItemVariants}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <PopBadge color="yellow" rotate={-3}>
            <Zap className="h-3 w-3" /> Your Hub
          </PopBadge>
          <PopHeading accent="DASHBOARD" className="text-4xl md:text-5xl mt-3">
            WELCOME BACK
          </PopHeading>
          <p className="text-[#1A1A1A]/70 mt-2 font-semibold">
            Here's your earning summary — let's stack more coins.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/earn">
            <PopButton color="coral" size="md" rounded="full" shadow={6}>
              <Zap className="h-4 w-4" /> Earn Now
            </PopButton>
          </Link>
          <Link href="/withdraw">
            <PopButton color="white" size="md" rounded="full" shadow={6}>
              <Wallet className="h-4 w-4" /> Withdraw
            </PopButton>
          </Link>
        </div>
      </motion.div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={popItemVariants}>
          <PopStatTile
            label="Available Balance"
            value={(wallet?.coinBalance || 0).toLocaleString()}
            sublabel={`~ $${(wallet?.usdBalance || 0).toFixed(2)} USD`}
            icon={<Wallet className="h-5 w-5" />}
            color="mint"
            rotate={-1}
          />
        </motion.div>
        <motion.div variants={popItemVariants}>
          <PopStatTile
            label="Today's Earnings"
            value={(summary?.todayEarned || 0).toLocaleString()}
            sublabel={`Weekly: ${(summary?.weekEarned || 0).toLocaleString()}`}
            icon={<TrendingUp className="h-5 w-5" />}
            color="yellow"
            rotate={1}
          />
        </motion.div>
        <motion.div variants={popItemVariants}>
          <PopStatTile
            label="Current Streak"
            value={
              <span className="flex items-center gap-2">
                <Flame className="h-8 w-8" />
                {summary?.streak || 0}
              </span>
            }
            sublabel={
              summary?.canCheckinToday ? (
                <Link href="/streak" className="inline-flex items-center font-black underline">
                  Claim today's reward <ArrowUpRight className="h-3 w-3 ml-1" />
                </Link>
              ) : (
                <span>Checked in today</span>
              )
            }
            icon={<Flame className="h-5 w-5" />}
            color="coral"
            rotate={-1}
          />
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Level Progress */}
          <motion.div variants={popItemVariants}>
            <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h3 className="font-black uppercase tracking-tight flex items-center gap-2 text-xl">
                    <span className="w-9 h-9 rounded-full bg-[#FFD166] border-[3px] border-black flex items-center justify-center shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                      <Trophy className="h-4 w-4 text-[#1A1A1A]" />
                    </span>
                    Level {summary?.level || 1}
                  </h3>
                  <p className="text-sm text-[#1A1A1A]/70 mt-1 font-semibold">
                    {xpToNext} XP needed for next level
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black">{xp}</span>
                  <span className="text-[#1A1A1A]/60 text-sm ml-1 font-bold">XP</span>
                </div>
              </div>

              <div className="relative h-5 bg-[#FFFDF7] rounded-full overflow-hidden border-[3px] border-black shadow-[inset_2px_2px_0_0_rgba(0,0,0,0.1)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  className="absolute top-0 left-0 h-full bg-[#00D1B2] border-r-[3px] border-black"
                />
              </div>
            </PopPanel>
          </motion.div>

          {/* Recent Activity */}
          <motion.div variants={popItemVariants}>
            <PopPanel color="cream" shadow={8} rounded="2xl" className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black uppercase tracking-tight text-xl">Recent Activity</h3>
                <Link href="/transactions">
                  <PopButton color="white" size="sm" rounded="full" shadow={4}>
                    View All
                  </PopButton>
                </Link>
              </div>

              <div className="space-y-3">
                {activity && activity.length > 0 ? (
                  activity.slice(0, 5).map((item: any) => {
                    const isWithdrawal = item.type === "withdrawal";
                    const isEarn = item.type === "earn";
                    const iconBg = isEarn
                      ? "bg-[#00D1B2]"
                      : isWithdrawal
                      ? "bg-[#FF5A5F]"
                      : "bg-[#118AB2]";
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 rounded-xl bg-white border-[3px] border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-11 h-11 rounded-xl border-[3px] border-black flex items-center justify-center text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] ${iconBg}`}
                          >
                            {isEarn ? (
                              <Target className="h-4 w-4" />
                            ) : isWithdrawal ? (
                              <Wallet className="h-4 w-4" />
                            ) : (
                              <Clock className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-sm">{item.description}</p>
                            <p className="text-xs text-[#1A1A1A]/60 font-semibold">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`font-black text-lg ${
                            isWithdrawal ? "text-[#FF5A5F]" : "text-[#00D1B2]"
                          }`}
                          style={{ WebkitTextStroke: "1px #1A1A1A" }}
                        >
                          {isWithdrawal ? "-" : "+"}
                          {item.coinAmount}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FFD166] border-4 border-black flex items-center justify-center mb-4 shadow-[4px_4px_0_0_rgba(0,0,0,1)] -rotate-3">
                      <Clock className="h-7 w-7 text-[#1A1A1A]" />
                    </div>
                    <p className="font-bold text-[#1A1A1A]/70">No recent activity yet</p>
                  </div>
                )}
              </div>
            </PopPanel>
          </motion.div>
        </div>

        {/* Sidebar widgets */}
        <div className="space-y-6">
          <motion.div variants={popItemVariants}>
            <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
              <h3 className="font-black uppercase tracking-tight text-xl mb-4">Quick Links</h3>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/earn">
                  <motion.div
                    whileHover={{ y: -3, x: -3 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="p-4 rounded-xl bg-[#FF5A5F] text-white border-[3px] border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <Target className="h-7 w-7" />
                    <span className="text-xs font-black uppercase">Offerwalls</span>
                  </motion.div>
                </Link>
                <Link href="/surveys">
                  <motion.div
                    whileHover={{ y: -3, x: -3 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="p-4 rounded-xl bg-[#00D1B2] text-white border-[3px] border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <Activity className="h-7 w-7" />
                    <span className="text-xs font-black uppercase">Surveys</span>
                  </motion.div>
                </Link>
                <Link href="/referrals">
                  <motion.div
                    whileHover={{ y: -3, x: -3 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="p-4 rounded-xl bg-[#FFD166] text-[#1A1A1A] border-[3px] border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <Users className="h-7 w-7" />
                    <span className="text-xs font-black uppercase">Refer</span>
                  </motion.div>
                </Link>
                <Link href="/leaderboard">
                  <motion.div
                    whileHover={{ y: -3, x: -3 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="p-4 rounded-xl bg-[#118AB2] text-white border-[3px] border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <Trophy className="h-7 w-7" />
                    <span className="text-xs font-black uppercase">Top Players</span>
                  </motion.div>
                </Link>
              </div>
            </PopPanel>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
