import { useState } from "react";
import { motion } from "framer-motion";
import { Target, ExternalLink, Star, Shield, Filter } from "lucide-react";
import { useListOfferwalls } from "@workspace/api-client-react";
import {
  PopPanel,
  PopButton,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

const TILE_COLORS = ["#FF5A5F", "#00D1B2", "#FFD166", "#118AB2"];

export default function Earn() {
  const [category, setCategory] = useState<string>("all");
  const { data, isLoading } = useListOfferwalls({
    query: { enabled: true, queryKey: ["earn-offerwalls"] } as any,
  });

  const offerwalls = (Array.isArray(data) ? data : (data as any)?.offerwalls) || [];
  const categories: string[] = [
    "all",
    ...Array.from(new Set(offerwalls.map((o: any) => o.category).filter(Boolean))) as string[],
  ];

  const filteredOfferwalls =
    category === "all"
      ? offerwalls
      : offerwalls.filter((o: any) => o.category === category);

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div
        variants={popItemVariants}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <PopBadge color="coral" rotate={-3}>
            <Target className="h-3 w-3" /> Earn More
          </PopBadge>
          <PopHeading accent="OFFERWALLS" className="text-4xl md:text-5xl mt-3">
            STACK COINS
          </PopHeading>
          <p className="text-[#1A1A1A]/70 mt-2 font-semibold">
            Complete offers, play games, and test apps to earn coins.
          </p>
        </div>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-white border-4 border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          <motion.div variants={popItemVariants} className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((c) => {
              const isActive = category === c;
              return (
                <PopButton
                  key={c}
                  color={isActive ? "coral" : "white"}
                  size="sm"
                  rounded="full"
                  shadow={isActive ? 6 : 4}
                  onClick={() => setCategory(c as string)}
                >
                  {c === "all" ? "All Partners" : c}
                </PopButton>
              );
            })}
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOfferwalls.map((wall: any, index: number) => {
              const accent = TILE_COLORS[index % TILE_COLORS.length];
              return (
                <motion.div key={wall.id} variants={popItemVariants}>
                  <PopPanel
                    color="white"
                    shadow={8}
                    rounded="2xl"
                    className="p-6 h-full flex flex-col relative"
                    whileHover={{ y: -4, x: -4, transition: { type: "spring", stiffness: 300, damping: 20 } }}
                  >
                    {wall.featured && (
                      <div className="absolute -top-3 -right-3">
                        <PopBadge color="yellow" rotate={6}>
                          <Star className="h-3 w-3 fill-[#1A1A1A]" /> Featured
                        </PopBadge>
                      </div>
                    )}

                    <div className="h-16 mb-4 flex items-center">
                      {wall.logo ? (
                        <img src={wall.logo} alt={wall.name} className="h-12 object-contain" />
                      ) : (
                        <div
                          className="h-14 w-14 rounded-xl border-4 border-black flex items-center justify-center font-black text-2xl text-white shadow-[4px_4px_0_0_rgba(0,0,0,1)]"
                          style={{ backgroundColor: accent }}
                        >
                          {wall.name.charAt(0)}
                        </div>
                      )}
                    </div>

                    <h3 className="text-xl font-black uppercase tracking-tight mb-2">{wall.name}</h3>
                    <p className="text-sm text-[#1A1A1A]/70 font-semibold flex-1 mb-6">
                      {wall.description || "Complete various offers and tasks to earn rewards."}
                    </p>

                    <div className="flex items-center justify-between mb-4">
                      <PopBadge color="mint" rotate={-2}>
                        <Shield className="h-3 w-3" /> Safe
                      </PopBadge>
                      {wall.category && (
                        <span className="text-xs font-black uppercase tracking-wider text-[#1A1A1A]/60">
                          {wall.category}
                        </span>
                      )}
                    </div>

                    <PopButton color="ink" size="md" rounded="full" shadow={6} fullWidth>
                      Open Wall <ExternalLink className="h-4 w-4" />
                    </PopButton>
                  </PopPanel>
                </motion.div>
              );
            })}
          </div>

          {filteredOfferwalls.length === 0 && (
            <motion.div variants={popItemVariants}>
              <PopPanel color="cream" shadow={8} rounded="2xl" className="p-12 text-center">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-[#FFD166] border-4 border-black flex items-center justify-center mb-5 shadow-[4px_4px_0_0_rgba(0,0,0,1)] -rotate-3">
                  <Filter className="h-9 w-9 text-[#1A1A1A]" />
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tight mb-2">
                  No offerwalls found
                </h3>
                <p className="text-[#1A1A1A]/70 font-semibold">
                  Try selecting a different category.
                </p>
              </PopPanel>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
}
