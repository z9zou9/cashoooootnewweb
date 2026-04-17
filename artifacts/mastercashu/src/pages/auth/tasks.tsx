import { motion } from "framer-motion";
import { ListTodo, CheckCircle2 } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

export default function Tasks() {
  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <ListTodo className="h-8 w-8 text-accent" /> Tasks
        </h1>
        <p className="text-muted-foreground mt-1">Complete platform tasks to earn bonus rewards.</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <GlassCard className="p-12 text-center flex flex-col items-center justify-center border-dashed border-2 border-white/10 bg-white/5">
          <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mb-6">
            <CheckCircle2 className="h-10 w-10 text-accent" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Custom Tasks Coming Soon</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            Soon you'll be able to complete custom tasks like following us on social media, joining our Discord, and creating content for extra coins.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 text-accent text-sm font-medium border border-accent/30">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            Under Construction
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
