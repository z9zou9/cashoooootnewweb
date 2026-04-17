import { motion } from "framer-motion";
import {
  Flame,
  Gift,
  Trophy,
  CheckCircle2,
  Star,
  Coins,
  Sparkles,
  Zap,
} from "lucide-react";
import { useGetStreak, useGetBadges, useDailyCheckin } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  PopPanel,
  PopButton,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

export default function Streak() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: streakData, isLoading: streakLoading } = useGetStreak({
    query: { enabled: true, queryKey: ["/api/gamification/streak"] } as any,
  });
  const { data: badgesData, isLoading: badgesLoading } = useGetBadges({
    query: { enabled: true, queryKey: ["/api/gamification/badges"] } as any,
  });
  const checkinMutation = useDailyCheckin();

  const handleCheckin = () => {
    checkinMutation.mutate(undefined, {
      onSuccess: (data) => {
        toast({
          title: "Check-in Successful!",
          description: `You earned ${data.coinsEarned} coins. Streak: ${data.newStreak} days!`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/gamification/streak"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/summary"] });
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      },
      onError: (error: any) => {
        toast({
          variant: "destructive",
          title: "Check-in Failed",
          description: error.error?.message || "Could not claim daily reward.",
        });
      },
    });
  };

  const isLoading = streakLoading || badgesLoading;

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <PopHeading className="text-4xl md:text-5xl" accent="STREAK">
            Daily
          </PopHeading>
          <p className="mt-2 text-[#1A1A1A]/70 font-semibold">
            Log in every day to claim free coins and unlock exclusive badges.
          </p>
        </div>
        <PopBadge color="coral" rotate={-3}>
          <Flame className="h-3 w-3" /> Don't break the chain
        </PopBadge>
      </motion.div>

      {isLoading ? (
        <div className="space-y-6">
          <div className="h-64 rounded-2xl bg-white border-4 border-black animate-pulse" />
          <div className="h-64 rounded-2xl bg-white border-4 border-black animate-pulse" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Daily Check-in Card */}
          <motion.div variants={popItemVariants}>
            <PopPanel color="yellow" shadow={10} rounded="3xl" className="p-8 relative overflow-hidden">
              <motion.div
                animate={{ rotate: [0, 8, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-10 -right-10 opacity-20 pointer-events-none"
              >
                <Flame className="w-72 h-72 text-[#FF5A5F]" />
              </motion.div>

              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left flex-1">
                  <div className="inline-flex items-center gap-3 mb-4">
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-16 h-16 rounded-full bg-[#FF5A5F] border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]"
                    >
                      <Flame className="h-8 w-8 text-white" fill="white" />
                    </motion.div>
                    <div className="text-6xl md:text-7xl font-black leading-none">
                      {streakData?.currentStreak || 0}
                    </div>
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight mb-2">
                    Day Streak
                  </h2>
                  <p className="font-semibold mb-6 max-w-md">
                    Keep your streak alive to earn bigger daily bonuses. Longest streak:{" "}
                    <span className="font-black">{streakData?.longestStreak || 0} days</span>.
                  </p>

                  <PopButton
                    color={streakData?.canCheckinToday ? "coral" : "ink"}
                    size="lg"
                    rounded="2xl"
                    shadow={6}
                    disabled={!streakData?.canCheckinToday || checkinMutation.isPending}
                    onClick={handleCheckin}
                  >
                    {checkinMutation.isPending
                      ? "Claiming..."
                      : streakData?.canCheckinToday
                      ? "Claim Today's Reward"
                      : "Reward Claimed"}
                    {streakData?.canCheckinToday ? (
                      <Gift className="h-5 w-5" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5" />
                    )}
                  </PopButton>
                </div>

                {/* Calendar Grid */}
                <div className="flex flex-wrap justify-center gap-3 bg-white border-4 border-black p-4 rounded-2xl shadow-[6px_6px_0_0_rgba(0,0,0,1)]">
                  {streakData?.streakRewards?.map((reward) => (
                    <motion.div
                      key={reward.day}
                      whileHover={{ y: -4, rotate: reward.claimed ? -3 : 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className={`w-16 h-24 rounded-xl flex flex-col items-center justify-center border-4 border-black shadow-[3px_3px_0_0_rgba(0,0,0,1)] ${
                        reward.claimed
                          ? "bg-[#FF5A5F] text-white"
                          : "bg-[#FFFDF7] text-[#1A1A1A]/60"
                      }`}
                    >
                      <div className="text-[10px] font-black uppercase mb-1">
                        Day {reward.day}
                      </div>
                      <div className="font-black text-lg">{reward.coins}</div>
                      <Coins className="h-3 w-3 mt-1 opacity-80" />
                    </motion.div>
                  ))}
                </div>
              </div>
            </PopPanel>
          </motion.div>

          {/* Badges Section */}
          <motion.div variants={popItemVariants}>
            <h2 className="text-2xl font-black uppercase tracking-tight mb-6 flex items-center gap-2">
              <Trophy className="h-6 w-6 text-[#FFD166]" fill="#FFD166" /> Achievement Badges
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {badgesData?.map((badge, i) => {
                const earned = badge.earned;
                const tileColor = earned
                  ? i % 3 === 0
                    ? "yellow"
                    : i % 3 === 1
                    ? "mint"
                    : "coral"
                  : "white";
                return (
                  <motion.div
                    key={badge.id}
                    whileHover={{ y: -4, rotate: earned ? (i % 2 ? 2 : -2) : 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <PopPanel
                      color={tileColor as any}
                      shadow={6}
                      rounded="2xl"
                      className={`p-6 text-center flex flex-col items-center justify-center h-full ${
                        earned ? "" : "opacity-70"
                      }`}
                    >
                      <div className="w-16 h-16 rounded-full bg-white border-4 border-black flex items-center justify-center mb-3 shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                        {badge.icon.includes("star") ? (
                          <Star
                            className="h-8 w-8 text-[#FFD166]"
                            fill={earned ? "#FFD166" : "none"}
                          />
                        ) : badge.icon.includes("flame") ? (
                          <Flame
                            className="h-8 w-8 text-[#FF5A5F]"
                            fill={earned ? "#FF5A5F" : "none"}
                          />
                        ) : badge.icon.includes("zap") ? (
                          <Zap
                            className="h-8 w-8 text-[#118AB2]"
                            fill={earned ? "#118AB2" : "none"}
                          />
                        ) : badge.icon.includes("sparkle") ? (
                          <Sparkles className="h-8 w-8 text-[#00D1B2]" />
                        ) : (
                          <Trophy
                            className="h-8 w-8 text-[#FFD166]"
                            fill={earned ? "#FFD166" : "none"}
                          />
                        )}
                      </div>
                      <h3 className="font-black text-sm uppercase tracking-tight mb-1">
                        {badge.name}
                      </h3>
                      <p className="text-xs font-semibold leading-snug opacity-90">
                        {badge.description}
                      </p>
                      {earned && (
                        <div className="mt-3">
                          <PopBadge color="ink">
                            <CheckCircle2 className="h-3 w-3" /> Earned
                          </PopBadge>
                        </div>
                      )}
                    </PopPanel>
                  </motion.div>
                );
              })}

              {!badgesData?.length && (
                <div className="col-span-full">
                  <PopPanel color="cream" shadow={6} rounded="2xl" className="p-12 text-center">
                    <p className="font-bold text-[#1A1A1A]/70">
                      Badges system is currently being initialized.
                    </p>
                  </PopPanel>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
