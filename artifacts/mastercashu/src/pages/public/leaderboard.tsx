import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Medal, Star, Shield, ArrowUp, ArrowDown } from "lucide-react";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export default function Leaderboard() {
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly" | "alltime">("weekly");
  const { data: leaderboard, isLoading } = useGetLeaderboard({ period }, { query: { enabled: true } });

  const topThree = leaderboard?.slice(0, 3) || [];
  const restOfBoard = leaderboard?.slice(3) || [];

  return (
    <div className="container max-w-5xl py-12">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center p-1 rounded-lg bg-white/5 border border-white/10 mb-8 backdrop-blur-md">
          {[
            { id: "daily", label: "Daily" },
            { id: "weekly", label: "Weekly" },
            { id: "monthly", label: "Monthly" },
            { id: "alltime", label: "All Time" },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id as any)}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                period === p.id 
                  ? "bg-primary text-white shadow-lg shadow-primary/25" 
                  : "text-muted-foreground hover:text-white hover:bg-white/5"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-gradient">Global Leaderboard</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          The top earners on MasterCashu. Compete for weekly cash prizes and exclusive badges.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full rounded-2xl bg-white/5" />
          <Skeleton className="h-16 w-full rounded-xl bg-white/5" />
          <Skeleton className="h-16 w-full rounded-xl bg-white/5" />
        </div>
      ) : (
        <div className="space-y-12">
          {/* Top 3 Podium */}
          {topThree.length > 0 && (
            <div className="flex flex-col md:flex-row items-end justify-center gap-4 md:gap-8 pt-12 pb-8">
              {/* Rank 2 */}
              {topThree[1] && (
                <motion.div 
                  initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                  className="w-full md:w-1/3 order-2 md:order-1"
                >
                  <GlassCard className="relative p-6 text-center border-t-4 border-t-slate-300 pt-10">
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full border-4 border-background bg-slate-300 flex items-center justify-center text-background font-bold text-xl shadow-lg">
                      2
                    </div>
                    <Avatar className="w-20 h-20 mx-auto mb-4 border-2 border-slate-300/50">
                      <AvatarImage src={topThree[1].avatar || ""} />
                      <AvatarFallback>{topThree[1].username.slice(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-lg mb-1 truncate">{topThree[1].username}</h3>
                    <div className="text-slate-300 font-mono font-semibold">
                      {topThree[1].totalEarned.toLocaleString()} Coins
                    </div>
                  </GlassCard>
                </motion.div>
              )}

              {/* Rank 1 */}
              {topThree[0] && (
                <motion.div 
                  initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
                  className="w-full md:w-1/3 order-1 md:order-2 z-10"
                >
                  <GlassCard className="relative p-8 text-center border-t-4 border-t-yellow-400 pt-12 shadow-[0_0_30px_rgba(250,204,21,0.15)] transform md:-translate-y-4">
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full border-4 border-background bg-yellow-400 flex items-center justify-center text-yellow-900 font-bold text-3xl shadow-[0_0_20px_rgba(250,204,21,0.5)]">
                      <Trophy className="w-8 h-8" />
                    </div>
                    <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-yellow-400/50 shadow-lg shadow-yellow-400/20">
                      <AvatarImage src={topThree[0].avatar || ""} />
                      <AvatarFallback>{topThree[0].username.slice(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-xl mb-1 truncate text-yellow-400">{topThree[0].username}</h3>
                    <div className="text-yellow-400/90 font-mono font-bold text-lg">
                      {topThree[0].totalEarned.toLocaleString()} Coins
                    </div>
                  </GlassCard>
                </motion.div>
              )}

              {/* Rank 3 */}
              {topThree[2] && (
                <motion.div 
                  initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                  className="w-full md:w-1/3 order-3"
                >
                  <GlassCard className="relative p-6 text-center border-t-4 border-t-amber-700 pt-10">
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full border-4 border-background bg-amber-700 flex items-center justify-center text-background font-bold text-xl shadow-lg">
                      3
                    </div>
                    <Avatar className="w-20 h-20 mx-auto mb-4 border-2 border-amber-700/50">
                      <AvatarImage src={topThree[2].avatar || ""} />
                      <AvatarFallback>{topThree[2].username.slice(0,2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-lg mb-1 truncate">{topThree[2].username}</h3>
                    <div className="text-amber-600 font-mono font-semibold">
                      {topThree[2].totalEarned.toLocaleString()} Coins
                    </div>
                  </GlassCard>
                </motion.div>
              )}
            </div>
          )}

          {/* Rest of list */}
          <div className="space-y-3">
            {restOfBoard.map((entry, index) => (
              <motion.div
                key={entry.userId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
              >
                <GlassCard className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors">
                  <div className="w-10 text-center font-bold text-muted-foreground">
                    #{entry.rank}
                  </div>
                  <Avatar className="w-12 h-12 border border-white/10">
                    <AvatarImage src={entry.avatar || ""} />
                    <AvatarFallback>{entry.username.slice(0,2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white truncate">{entry.username}</h4>
                    <div className="text-xs text-muted-foreground">Level {entry.level}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-primary">
                      {entry.totalEarned.toLocaleString()} <span className="text-xs font-sans text-muted-foreground">Coins</span>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
            {restOfBoard.length === 0 && topThree.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No leaderboard data available for this period yet.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
