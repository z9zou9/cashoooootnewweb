import { motion } from "framer-motion";
import { Activity, Clock } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

export default function Surveys() {
  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Activity className="h-8 w-8 text-secondary" /> Surveys
        </h1>
        <p className="text-muted-foreground mt-1">Share your opinion and earn coins.</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <GlassCard className="p-12 text-center flex flex-col items-center justify-center border-dashed border-2 border-white/10 bg-white/5">
          <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mb-6">
            <Clock className="h-10 w-10 text-secondary" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Premium Surveys Coming Soon</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            We are currently partnering with top survey providers to bring you high-paying, reliable surveys tailored to your profile.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/20 text-secondary text-sm font-medium border border-secondary/30">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            Check back next week
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
