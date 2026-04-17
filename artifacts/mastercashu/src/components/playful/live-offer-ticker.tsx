import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radio, Coins, Lock, Trophy } from "lucide-react";
import { useListLiveConversions } from "@workspace/api-client-react";

function timeAgo(date: string | Date) {
  const d = new Date(date).getTime();
  const diff = Math.max(0, Date.now() - d);
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  return `${days}d ago`;
}

const ROW_BG = ["bg-[#FFD166]", "bg-[#00D1B2]/30", "bg-[#FF5A5F]/15", "bg-[#118AB2]/15"];

export function LiveOfferTicker() {
  const { data, isLoading } = useListLiveConversions(
    { limit: 18 },
    {
      query: {
        enabled: true,
        queryKey: ["live-conversions"],
        refetchInterval: 8000,
      } as any,
    },
  );

  const items = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  return (
    <div className="rounded-2xl border-[4px] border-black bg-[#1A1A1A] shadow-[6px_6px_0_0_rgba(0,0,0,1)] overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#1A1A1A] text-white border-b-[3px] border-black">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF5A5F] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF5A5F]" />
          </span>
          <Radio className="h-4 w-4 text-[#FFD166]" />
          <h3 className="font-black uppercase tracking-wider text-sm">Live Offers</h3>
          <span className="text-[10px] font-bold text-white/60 hidden sm:inline">
            real-time across the platform
          </span>
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest bg-[#FFD166] text-[#1A1A1A] border-2 border-white px-2 py-0.5 rounded-md">
          {items.length} recent
        </span>
      </div>

      <div className="bg-[#FFFDF7]">
        {isLoading && items.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs font-bold text-[#1A1A1A]/60">
            Loading the live feed…
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs font-bold text-[#1A1A1A]/60">
            No completions yet — be the first!
          </div>
        ) : (
          <div className="relative overflow-hidden group">
            <div className="flex gap-3 py-3 px-3 animate-[scroll_45s_linear_infinite] group-hover:[animation-play-state:paused]">
              {[...items, ...items].map((c: any, idx: number) => (
                <LiveOfferChip key={`${c.id}-${idx}`} item={c} idx={idx} />
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

function LiveOfferChip({ item, idx }: { item: any; idx: number }) {
  const initials = (item.username || "?").slice(0, 2).toUpperCase();
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`shrink-0 flex items-center gap-2.5 border-[3px] border-black rounded-xl px-3 py-2 shadow-[3px_3px_0_0_rgba(0,0,0,1)] ${ROW_BG[idx % ROW_BG.length]}`}
    >
      <div className="h-8 w-8 rounded-md border-2 border-black bg-white flex items-center justify-center font-black text-xs shrink-0 overflow-hidden">
        {item.avatar ? (
          <img src={item.avatar} alt="" className="h-full w-full object-cover" />
        ) : item.isPrivate ? (
          <Lock className="h-3.5 w-3.5 text-[#1A1A1A]/70" />
        ) : (
          initials
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wide truncate">
          <span className="truncate max-w-[110px]">{item.username}</span>
          <span className="text-[#1A1A1A]/40">·</span>
          <span className="truncate max-w-[110px] text-[#1A1A1A]">{item.offerwallName}</span>
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <Coins className="h-3 w-3 text-[#118AB2]" />
          <span className="font-mono font-black text-[11px] text-[#118AB2]">
            +{Math.round(item.coinsAwarded).toLocaleString()}
          </span>
          <span className="text-[10px] font-bold text-[#1A1A1A]/60 ml-1">
            {timeAgo(item.createdAt)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// Vertical / list variant used on the admin page.
export function LiveOfferList() {
  const { data, isLoading } = useListLiveConversions(
    { limit: 30 },
    {
      query: {
        enabled: true,
        queryKey: ["admin-live-conversions"],
        refetchInterval: 5000,
      } as any,
    },
  );
  const items = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  if (isLoading && items.length === 0) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-16 w-full rounded-xl bg-[#FFFDF7] border-4 border-black animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="px-4 py-8 text-center text-[#1A1A1A]/60 font-bold bg-[#FFFDF7] border-4 border-black rounded-xl">
        Live feed is quiet — no approved completions yet.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence initial={false}>
        {items.map((c: any, idx: number) => (
          <motion.div
            key={c.id}
            layout
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className={`flex items-center gap-3 border-[3px] border-black rounded-xl px-3 py-2.5 shadow-[3px_3px_0_0_rgba(0,0,0,1)] ${
              idx % 2 === 0 ? "bg-white" : "bg-[#FFFDF7]"
            }`}
          >
            <div className="h-10 w-10 rounded-lg border-[3px] border-black bg-[#FFD166] flex items-center justify-center font-black shrink-0 overflow-hidden">
              {c.avatar ? (
                <img src={c.avatar} alt="" className="h-full w-full object-cover" />
              ) : c.isPrivate ? (
                <Lock className="h-4 w-4 text-[#1A1A1A]/70" />
              ) : (
                <span className="text-sm">{(c.username || "?").slice(0, 2).toUpperCase()}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-black text-sm truncate">{c.username}</span>
                {c.isPrivate && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-[#1A1A1A] text-[#FFD166] border-2 border-black px-1.5 py-0.5 rounded">
                    <Lock className="h-2.5 w-2.5" /> Private
                  </span>
                )}
                {c.country && (
                  <span className="text-[10px] font-bold text-[#1A1A1A]/60 uppercase">{c.country}</span>
                )}
              </div>
              <div className="text-xs font-semibold text-[#1A1A1A]/70 truncate">
                <span className="font-black text-[#1A1A1A]">{c.offerwallName}</span>
                {c.offerId ? <span className="text-[#1A1A1A]/50"> · ref {c.offerId}</span> : null}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center gap-1 justify-end">
                <Trophy className="h-3.5 w-3.5 text-[#FF5A5F]" />
                <span className="font-mono font-black text-sm text-[#118AB2]">
                  +{Math.round(c.coinsAwarded).toLocaleString()}
                </span>
              </div>
              <div className="text-[10px] font-bold text-[#1A1A1A]/60">{timeAgo(c.createdAt)}</div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
