import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, X, Music, Coins, Sparkles, Check, Play } from "lucide-react";
import { previewPack, setSoundPack, getSoundPack, type SoundPack, type SoundEvent } from "@/lib/sound";
import { PopButton } from "./primitives";

const PACKS: {
  id: SoundPack;
  name: string;
  tagline: string;
  blurb: string;
  color: "coral" | "mint" | "yellow" | "cobalt";
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "arcade",
    name: "Arcade Pop",
    tagline: "8-bit retro game energy",
    blurb: "Chiptune bleeps and Mario-style coin pings. Loud, fun, nostalgic.",
    color: "coral",
    icon: Music,
  },
  {
    id: "cascade",
    name: "Coin Cascade",
    tagline: "Bell-like waterfall of coins",
    blurb: "Smooth sine-wave bells that cascade like real coins falling. Satisfying and rewarding.",
    color: "yellow",
    icon: Coins,
  },
  {
    id: "soft",
    name: "Soft UI",
    tagline: "Subtle, premium taps",
    blurb: "Quiet airy clicks and gentle chimes. Tasteful, never intrusive.",
    color: "mint",
    icon: Sparkles,
  },
];

const SAMPLE_EVENTS: { event: SoundEvent; label: string }[] = [
  { event: "click", label: "Click" },
  { event: "coin", label: "Coin" },
  { event: "success", label: "Win" },
  { event: "error", label: "Error" },
];

export function SoundPicker() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<SoundPack>(getSoundPack());
  const [pulsing, setPulsing] = useState<string | null>(null);

  const playSample = (pack: SoundPack, event: SoundEvent) => {
    previewPack(pack, event);
    const key = `${pack}-${event}`;
    setPulsing(key);
    setTimeout(() => setPulsing((k) => (k === key ? null : k)), 250);
  };

  const choose = (pack: SoundPack) => {
    setSelected(pack);
    setSoundPack(pack);
    previewPack(pack, "success");
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        whileHover={{ y: -3, rotate: -2 }}
        whileTap={{ y: 0, scale: 0.95 }}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border-[3px] border-black bg-[#FFD166] px-5 py-3 font-black uppercase tracking-wide text-sm text-[#1A1A1A] shadow-[5px_5px_0_0_rgba(0,0,0,1)] hover:shadow-[7px_7px_0_0_rgba(0,0,0,1)] transition-shadow"
        aria-label="Pick a sound pack"
      >
        <Volume2 className="h-4 w-4" />
        Pick Sound
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/50 overflow-y-auto"
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Choose a sound pack"
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="w-full max-w-3xl my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rounded-2xl sm:rounded-3xl border-[4px] border-black bg-[#FFFDF7] shadow-[6px_6px_0_0_rgba(0,0,0,1)] sm:shadow-[10px_10px_0_0_rgba(0,0,0,1)] p-4 sm:p-7 max-h-[92vh] overflow-y-auto">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-3xl font-black uppercase tracking-tight">
                      Pick your <span className="text-[#FF5A5F]">sound</span>
                    </h2>
                    <p className="text-[#1A1A1A]/70 font-semibold mt-1 text-sm">
                      Try each pack below. Click a pack to make it active across the whole app.
                    </p>
                  </div>
                  <button
                    onClick={() => setOpen(false)}
                    aria-label="Close"
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {PACKS.map((pack) => {
                    const isActive = selected === pack.id;
                    const bg = {
                      coral: "#FF5A5F",
                      mint: "#00D1B2",
                      yellow: "#FFD166",
                      cobalt: "#118AB2",
                    }[pack.color];
                    const Icon = pack.icon;
                    return (
                      <motion.div
                        key={pack.id}
                        whileHover={{ y: -4 }}
                        className="rounded-2xl border-[4px] border-black bg-white shadow-[6px_6px_0_0_rgba(0,0,0,1)] overflow-hidden"
                      >
                        <div
                          className="px-4 py-4 border-b-[3px] border-black flex items-center gap-3"
                          style={{ background: bg }}
                        >
                          <div className="h-10 w-10 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-white shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                            <Icon className="h-5 w-5 text-[#1A1A1A]" />
                          </div>
                          <div className="flex-1">
                            <div className="font-black uppercase text-[#1A1A1A] tracking-tight leading-tight">
                              {pack.name}
                            </div>
                            <div className="text-xs font-bold text-[#1A1A1A]/80 leading-tight">
                              {pack.tagline}
                            </div>
                          </div>
                        </div>

                        <div className="p-4 space-y-3">
                          <p className="text-xs font-semibold text-[#1A1A1A]/75 leading-snug min-h-[2.5rem]">
                            {pack.blurb}
                          </p>

                          <div className="grid grid-cols-2 gap-2">
                            {SAMPLE_EVENTS.map((s) => {
                              const key = `${pack.id}-${s.event}`;
                              const isPulse = pulsing === key;
                              return (
                                <motion.button
                                  key={s.event}
                                  onClick={() => playSample(pack.id, s.event)}
                                  animate={isPulse ? { scale: [1, 1.08, 1] } : {}}
                                  transition={{ duration: 0.25 }}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border-[3px] border-black bg-[#FFFDF7] py-2 text-xs font-black uppercase tracking-wide shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                                >
                                  <Play className="h-3 w-3 fill-current" />
                                  {s.label}
                                </motion.button>
                              );
                            })}
                          </div>

                          <PopButton
                            color={isActive ? "mint" : pack.color}
                            size="sm"
                            fullWidth
                            rounded="xl"
                            onClick={() => choose(pack.id)}
                          >
                            {isActive ? (
                              <>
                                <Check className="h-4 w-4" /> Active
                              </>
                            ) : (
                              <>Use this pack</>
                            )}
                          </PopButton>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 text-xs font-bold text-[#1A1A1A]/70">
                  <span>
                    Currently active:{" "}
                    <span className="text-[#1A1A1A] font-black uppercase">
                      {PACKS.find((p) => p.id === selected)?.name}
                    </span>
                  </span>
                  <span>Tip: tap a sample button to preview, then "Use this pack" to lock it in.</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
