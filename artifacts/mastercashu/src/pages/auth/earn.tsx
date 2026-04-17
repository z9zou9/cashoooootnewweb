import { useState } from "react";
import { motion } from "framer-motion";
import { Target, ExternalLink, Star, Shield, Filter } from "lucide-react";
import { useListOfferwalls } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Earn() {
  const [category, setCategory] = useState<string>("all");
  const { data, isLoading } = useListOfferwalls({ query: { enabled: true } });

  const offerwalls = data?.offerwalls || [];
  const categories = ["all", ...Array.from(new Set(offerwalls.map(o => o.category).filter(Boolean)))];

  const filteredOfferwalls = category === "all" 
    ? offerwalls 
    : offerwalls.filter(o => o.category === category);

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <Target className="h-8 w-8 text-primary" /> Offerwalls
          </h1>
          <p className="text-muted-foreground mt-1">Complete offers, play games, and test apps to earn coins.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className="h-64 rounded-xl bg-white/5" />
          ))}
        </div>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map(c => (
              <Button
                key={c}
                variant={category === c ? "default" : "outline"}
                className={category === c ? "bg-primary" : "border-white/10 bg-white/5"}
                onClick={() => setCategory(c as string)}
              >
                {c === "all" ? "All Partners" : c}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOfferwalls.map((wall, index) => (
              <motion.div
                key={wall.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <GlassCard className="p-6 h-full flex flex-col group relative overflow-hidden">
                  {wall.featured && (
                    <div className="absolute top-4 right-4 text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-500" /> Featured
                    </div>
                  )}
                  
                  <div className="h-16 mb-4 flex items-center">
                    {wall.logo ? (
                      <img src={wall.logo} alt={wall.name} className="h-12 object-contain" />
                    ) : (
                      <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center font-bold text-xl text-primary">
                        {wall.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">{wall.name}</h3>
                  <p className="text-sm text-muted-foreground flex-1 mb-6">
                    {wall.description || "Complete various offers and tasks to earn rewards."}
                  </p>

                  <div className="flex items-center justify-between mb-4">
                    <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
                      <Shield className="h-3 w-3 mr-1" /> Safe
                    </Badge>
                    {wall.category && (
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">{wall.category}</span>
                    )}
                  </div>

                  <Button className="w-full bg-white/10 hover:bg-primary hover:text-white border border-white/5 transition-all group-hover:shadow-[0_0_20px_-5px_rgba(124,58,237,0.5)]">
                    Open Wall <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          {filteredOfferwalls.length === 0 && (
            <div className="text-center py-20">
              <Filter className="h-12 w-12 text-muted-foreground opacity-20 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-white mb-2">No offerwalls found</h3>
              <p className="text-muted-foreground">Try selecting a different category.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
