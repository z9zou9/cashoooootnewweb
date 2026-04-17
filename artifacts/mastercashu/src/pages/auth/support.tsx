import { motion } from "framer-motion";
import { LifeBuoy, MessageSquare, BookOpen } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";

export default function Support() {
  return (
    <div className="space-y-8 pb-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <LifeBuoy className="h-8 w-8 text-emerald-500" /> Help Center
        </h1>
        <p className="text-muted-foreground mt-1">Need assistance? We're here to help.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard className="p-8 text-center h-full flex flex-col items-center border-t-4 border-t-emerald-500">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
              <MessageSquare className="h-8 w-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Contact Support</h3>
            <p className="text-muted-foreground mb-6 flex-1">
              Having issues with a withdrawal or missing coins from an offer? Open a ticket with our support team.
            </p>
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
              Open Ticket
            </Button>
          </GlassCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <GlassCard className="p-8 text-center h-full flex flex-col items-center border-t-4 border-t-blue-500">
            <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-6">
              <BookOpen className="h-8 w-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Knowledge Base</h3>
            <p className="text-muted-foreground mb-6 flex-1">
              Browse our comprehensive guides on how to maximize your earnings and avoid common issues.
            </p>
            <Button variant="outline" className="w-full border-blue-500/30 text-blue-400 hover:bg-blue-500/10">
              Read Guides
            </Button>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
