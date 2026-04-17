import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Trophy, Crown, Medal, Award, Coins, Home as HomeIcon } from "lucide-react";
import { useGetLeaderboard } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import {
  PopBackground,
  PopPanel,
  PopButton,
  PopBadge,
} from "@/components/playful/primitives";
import { cn } from "@/lib/utils";

type Period = "daily" | "weekly" | "monthly" | "alltime";

const PERIODS: { id: Period; label: string }[] = [
  { id: "daily", label: "Today" },
  { id: "weekly", label: "Week" },
  { id: "monthly", label: "Month" },
  { id: "alltime", label: "All Time" },
];

export default function Leaderboard() {
  const [period, setPeriod] = useState<Period>("weekly");
  const { isAuthenticated } = useAuth();
  const { data: leaderboard, isLoading } = useGetLeaderboard(
    { period },
    { query: { enabled: true, queryKey: ["leaderboard", period] } } as any,
  );

  const topThree = leaderboard?.slice(0, 3) || [];
  const restOfBoard = leaderboard?.slice(3) || [];

  return (
    <PopBackground>
      {/* Mini nav */}
      <header className="border-b-4 border-black bg-[#FFFDF7]/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
                className="w-11 h-11 rounded-full bg-[#FFD166] border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]"
              >
                <Coins className="h-5 w-5 text-[#1A1A1A]" />
              </motion.div>
              <span className="text-xl font-black tracking-tight">MasterCashu</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/">
              <PopButton color="white" size="sm" shadow={4} rounded="full">
                <HomeIcon className="h-4 w-4" /> Home
              </PopButton>
            </Link>
            <Link href={isAuthenticated ? "/dashboard" : "/register"}>
              <PopButton color="coral" size="sm" shadow={4} rounded="full">
                {isAuthenticated ? "Dashboard" : "Join Free"}
              </PopButton>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <PopBadge color="yellow" rotate={-3} className="mb-5">
            <Trophy className="h-3 w-3" /> Wall of Fame
          </PopBadge>
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tight mb-4">
            Top <span className="text-[#FF5A5F]" style={{ WebkitTextStroke: "2px #1A1A1A" }}>Earners</span>
          </h1>
          <p className="text-lg font-semibold text-[#1A1A1A]/70 max-w-xl mx-auto">
            The legends grinding the most coins. Compete for weekly cash prizes & exclusive perks.
          </p>
        </motion.div>

        {/* Period filter */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex items-center gap-2 p-2 bg-white border-4 border-black rounded-full shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={cn(
                  "px-5 py-2 rounded-full text-sm font-black uppercase tracking-wide transition-all border-2",
                  period === p.id
                    ? "bg-[#FF5A5F] text-white border-black shadow-[3px_3px_0_0_rgba(0,0,0,1)]"
                    : "border-transparent text-[#1A1A1A] hover:bg-[#FFD166]/40",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="h-64 bg-white border-4 border-black rounded-2xl shadow-[6px_6px_0_0_rgba(0,0,0,1)] animate-pulse" />
            <div className="h-16 bg-white border-4 border-black rounded-2xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] animate-pulse" />
            <div className="h-16 bg-white border-4 border-black rounded-2xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] animate-pulse" />
          </div>
        ) : (
          <div className="space-y-12">
            {/* Top 3 */}
            {topThree.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                {/* Rank 2 */}
                {topThree[1] && (
                  <PodiumCard
                    rank={2}
                    name={topThree[1].username}
                    earned={topThree[1].totalEarned}
                    color="cobalt"
                    rotate={-3}
                    delay={0.15}
                    icon={<Medal className="h-7 w-7" />}
                  />
                )}
                {topThree[0] && (
                  <PodiumCard
                    rank={1}
                    name={topThree[0].username}
                    earned={topThree[0].totalEarned}
                    color="yellow"
                    rotate={0}
                    delay={0.05}
                    crown
                    icon={<Crown className="h-8 w-8" />}
                  />
                )}
                {topThree[2] && (
                  <PodiumCard
                    rank={3}
                    name={topThree[2].username}
                    earned={topThree[2].totalEarned}
                    color="coral"
                    rotate={3}
                    delay={0.25}
                    icon={<Award className="h-7 w-7" />}
                  />
                )}
              </div>
            )}

            {/* Rest */}
            <div className="space-y-3">
              {restOfBoard.map((entry: any, i: number) => (
                <motion.div
                  key={entry.userId}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.04 }}
                >
                  <div className="flex items-center gap-4 bg-white border-4 border-black rounded-2xl px-5 py-4 shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:shadow-[6px_6px_0_0_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all">
                    <div className="w-12 h-12 rounded-full bg-[#FFD166] border-[3px] border-black flex items-center justify-center font-black text-lg shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
                      #{entry.rank}
                    </div>
                    <div className="w-12 h-12 rounded-full bg-[#00D1B2] border-[3px] border-black flex items-center justify-center font-black text-[#1A1A1A]">
                      {entry.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black text-lg truncate">{entry.username}</h4>
                      <p className="text-xs font-bold text-[#1A1A1A]/60 uppercase tracking-wide">
                        Level {entry.level}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-xl text-[#FF5A5F]">
                        {entry.totalEarned.toLocaleString()}
                      </div>
                      <div className="text-xs font-bold text-[#1A1A1A]/60 uppercase">coins</div>
                    </div>
                  </div>
                </motion.div>
              ))}
              {restOfBoard.length === 0 && topThree.length === 0 && (
                <PopPanel color="white" className="text-center py-16">
                  <Trophy className="h-16 w-16 mx-auto mb-4 text-[#1A1A1A]/20" />
                  <p className="font-bold text-[#1A1A1A]/60">
                    No leaderboard data yet for this period. Be the first!
                  </p>
                </PopPanel>
              )}
            </div>
          </div>
        )}
      </div>
    </PopBackground>
  );
}

function PodiumCard({
  rank,
  name,
  earned,
  color,
  rotate,
  delay,
  crown = false,
  icon,
}: {
  rank: number;
  name: string;
  earned: number;
  color: "yellow" | "cobalt" | "coral";
  rotate: number;
  delay: number;
  crown?: boolean;
  icon: React.ReactNode;
}) {
  const bg = { yellow: "bg-[#FFD166]", cobalt: "bg-[#118AB2]", coral: "bg-[#FF5A5F]" }[color];
  const text = color === "yellow" ? "text-[#1A1A1A]" : "text-white";
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{ type: "spring", stiffness: 200, damping: 18, delay }}
      className={cn(
        "relative border-4 border-black rounded-3xl p-6 text-center shadow-[10px_10px_0_0_rgba(0,0,0,1)]",
        bg,
        text,
        crown && "md:-translate-y-6 md:scale-105",
      )}
    >
      <div className="absolute -top-7 left-1/2 -translate-x-1/2">
        <div className={cn("w-14 h-14 rounded-full bg-white border-4 border-black flex items-center justify-center text-[#1A1A1A] shadow-[4px_4px_0_0_rgba(0,0,0,1)]")}>
          {icon}
        </div>
      </div>
      <div className="mt-6">
        <div className="text-5xl font-black mb-2">#{rank}</div>
        <h3 className="font-black text-xl truncate uppercase">{name}</h3>
        <div className="mt-3 inline-block bg-white border-[3px] border-black rounded-full px-4 py-1 shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
          <span className="font-black text-[#1A1A1A]">{earned.toLocaleString()}</span>
          <span className="font-bold text-[#1A1A1A]/60 text-xs ml-1 uppercase">coins</span>
        </div>
      </div>
    </motion.div>
  );
}
