import { motion } from "framer-motion";
import { Radio, Lock, Eye } from "lucide-react";
import { useListLiveConversions } from "@workspace/api-client-react";
import {
  PopPanel,
  PopHeading,
  PopStatTile,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";
import { LiveOfferList } from "@/components/playful/live-offer-ticker";

export default function AdminLiveOffers() {
  const { data } = useListLiveConversions(
    { limit: 30 },
    {
      query: {
        enabled: true,
        queryKey: ["admin-live-conversions"],
        refetchInterval: 5000,
      } as any,
    },
  );

  const items = Array.isArray(data) ? data : [];
  const totalCoins = items.reduce((sum: number, c: any) => sum + Number(c.coinsAwarded || 0), 0);
  const totalUsd = items.reduce((sum: number, c: any) => sum + Number(c.usdValue || 0), 0);
  const privateCount = items.filter((c: any) => c.isPrivate).length;
  const publicCount = items.length - privateCount;

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Offers">
            <span className="relative inline-flex items-center justify-center">
              <span className="absolute inline-flex h-9 w-9 rounded-full bg-[#FF5A5F]/40 animate-ping" />
              <Radio className="h-9 w-9 text-[#FF5A5F] relative" />
            </span>
            Live
          </PopHeading>
          <p className="text-[#1A1A1A]/70 font-semibold mt-2">
            Real-time view of every offer your users are completing right now.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest bg-[#1A1A1A] text-[#FFD166] border-[3px] border-black px-3 py-2 rounded-full shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
          <span className="h-2 w-2 rounded-full bg-[#FF5A5F] animate-pulse" />
          Auto refresh · 5s
        </span>
      </motion.div>

      <motion.div variants={popItemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <PopStatTile color="coral" label="Recent completions" value={items.length} />
        <PopStatTile color="mint" label="Coins awarded" value={Math.round(totalCoins).toLocaleString()} />
        <PopStatTile color="yellow" label="USD value" value={`$${totalUsd.toFixed(4)}`} />
        <PopStatTile color="cobalt" label="Public / Private" value={`${publicCount} / ${privateCount}`} />
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="font-black uppercase tracking-tight text-lg flex items-center gap-2">
              <Eye className="h-5 w-5 text-[#118AB2]" /> Live feed
            </h3>
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-wider">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#00D1B2]" /> Public
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3" /> Private (anonymised everywhere)
              </span>
            </div>
          </div>
          <LiveOfferList />
        </PopPanel>
      </motion.div>
    </motion.div>
  );
}
