import { motion } from "framer-motion";
import { Flame, Calendar, Gift, Trophy, CheckCircle2, Star } from "lucide-react";
import { useGetStreak, useGetBadges, useDailyCheckin } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Streak() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: streakData, isLoading: streakLoading } = useGetStreak({ query: { enabled: true } });
  const { data: badgesData, isLoading: badgesLoading } = useGetBadges({ query: { enabled: true } });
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
      }
    });
  };

  const isLoading = streakLoading || badgesLoading;

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Flame className="h-8 w-8 text-orange-500" /> Daily Streak & Rewards
        </h1>
        <p className="text-muted-foreground mt-1">Log in every day to claim free coins and unlock exclusive badges.</p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-64 rounded-xl bg-white/5" />
          <Skeleton className="h-64 rounded-xl bg-white/5" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Daily Check-in Card */}
          <GlassCard className="p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
              <Flame className="w-64 h-64 text-orange-500" />
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-bold mb-2">Current Streak: <span className="text-orange-500">{streakData?.currentStreak || 0} Days</span></h2>
                <p className="text-muted-foreground mb-6 max-w-md">
                  Keep your streak alive to earn bigger daily bonuses. 
                  Longest streak: <span className="text-white font-medium">{streakData?.longestStreak || 0} days</span>.
                </p>
                
                <Button 
                  size="lg" 
                  className={`px-8 shadow-lg ${
                    streakData?.canCheckinToday 
                      ? "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-orange-500/30" 
                      : "bg-white/10 text-white/50 cursor-not-allowed border-white/5 hover:bg-white/10"
                  }`}
                  disabled={!streakData?.canCheckinToday || checkinMutation.isPending}
                  onClick={handleCheckin}
                >
                  {checkinMutation.isPending ? "Claiming..." : 
                   streakData?.canCheckinToday ? "Claim Today's Reward" : 
                   "Reward Claimed"}
                  {streakData?.canCheckinToday && <Gift className="ml-2 h-5 w-5" />}
                  {!streakData?.canCheckinToday && <CheckCircle2 className="ml-2 h-5 w-5" />}
                </Button>
              </div>

              {/* Calendar Grid */}
              <div className="flex gap-3 bg-black/20 p-4 rounded-2xl border border-white/5">
                {streakData?.streakRewards?.map((reward) => (
                  <div 
                    key={reward.day}
                    className={`w-14 h-20 rounded-xl flex flex-col items-center justify-center border ${
                      reward.claimed 
                        ? "bg-orange-500/20 border-orange-500/50 text-orange-400" 
                        : "bg-white/5 border-white/10 text-muted-foreground"
                    }`}
                  >
                    <div className="text-xs font-medium mb-2 uppercase">Day {reward.day}</div>
                    <div className="font-bold">{reward.coins}</div>
                    <Coins className="h-3 w-3 mt-1 opacity-50" />
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Badges Section */}
          <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Trophy className="h-6 w-6 text-yellow-500" /> Achievement Badges
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {badgesData?.map((badge) => (
                <GlassCard 
                  key={badge.id} 
                  className={`p-6 text-center flex flex-col items-center justify-center transition-all ${
                    badge.earned ? "border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.1)]" : "opacity-60 grayscale"
                  }`}
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                    badge.earned ? "bg-yellow-500/20" : "bg-white/10"
                  }`}>
                    {/* Placeholder for real icons based on badge.icon string */}
                    {badge.icon.includes('star') ? <Star className={`h-8 w-8 ${badge.earned ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"}`} /> :
                     badge.icon.includes('flame') ? <Flame className={`h-8 w-8 ${badge.earned ? "text-orange-500 fill-orange-500" : "text-muted-foreground"}`} /> :
                     <Trophy className={`h-8 w-8 ${badge.earned ? "text-yellow-500" : "text-muted-foreground"}`} />}
                  </div>
                  <h3 className={`font-bold text-sm mb-1 ${badge.earned ? "text-white" : "text-muted-foreground"}`}>{badge.name}</h3>
                  <p className="text-xs text-muted-foreground leading-snug">{badge.description}</p>
                </GlassCard>
              ))}
              
              {!badgesData?.length && (
                <div className="col-span-full text-center py-12 text-muted-foreground bg-white/5 rounded-xl border border-white/5">
                  Badges system is currently being initialized.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Ensure Coins is available
import { Coins } from "lucide-react";
