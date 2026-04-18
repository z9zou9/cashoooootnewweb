import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Check, X, Sparkles } from "lucide-react";

const STORAGE_KEY = "mc_notif_prompt_accepted";
const SHOW_DELAY_MS = 3500;

function alreadyHandled(): boolean {
  if (typeof window === "undefined") return true;
  if (!("Notification" in window)) return true;
  if (Notification.permission !== "default") return true;
  if (localStorage.getItem(STORAGE_KEY) === "yes") return true;
  return false;
}

export function NotificationPermissionPrompt() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (alreadyHandled()) return;
    const t = setTimeout(() => {
      if (!alreadyHandled()) setOpen(true);
    }, SHOW_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const handleYes = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      if (result === "granted") {
        localStorage.setItem(STORAGE_KEY, "yes");
        try {
          new Notification("MasterCashu", {
            body: "You're all set! We'll ping you about big rewards.",
            icon: "/favicon.ico",
          });
        } catch {
          // Some browsers throw on direct construction in non-SW contexts; ignore.
        }
      }
      // If "denied" or "default", do NOT persist → will re-prompt on next refresh
      // (browser may not re-show its native dialog, but our card will stay dismissed
      // for this session only).
      setOpen(false);
    } catch {
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDismiss = () => {
    // Intentionally do NOT write to localStorage — user wants a reminder on refresh.
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Soft scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-[#1A1A1A]/30 backdrop-blur-[2px]"
            onClick={handleDismiss}
            data-testid="notif-prompt-scrim"
          />

          {/* Card */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notif-prompt-title"
            data-testid="notif-prompt"
            initial={{ opacity: 0, y: 40, scale: 0.92, rotate: -1.5 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -1.5 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="fixed bottom-6 right-6 z-[61] w-[min(92vw,380px)]"
          >
            <div className="relative rounded-2xl border-[3px] border-[#1A1A1A] bg-[#FFFDF7] p-5 shadow-[8px_8px_0_0_#1A1A1A]">
              {/* Decorative chip */}
              <motion.div
                initial={{ rotate: -8, scale: 0.8 }}
                animate={{ rotate: -8, scale: 1 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 380, damping: 18 }}
                className="absolute -top-4 -left-4 inline-flex items-center gap-1 rounded-full border-[3px] border-[#1A1A1A] bg-[#FFD166] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#1A1A1A] shadow-[3px_3px_0_0_#1A1A1A]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                New
              </motion.div>

              {/* Close */}
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close"
                data-testid="notif-prompt-close"
                className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border-[2px] border-[#1A1A1A] bg-white text-[#1A1A1A] shadow-[2px_2px_0_0_#1A1A1A] transition-transform hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_#1A1A1A]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-start gap-3 pr-8">
                <motion.div
                  initial={{ rotate: -10, scale: 0.7 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 14 }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[3px] border-[#1A1A1A] bg-[#FF5A5F] shadow-[3px_3px_0_0_#1A1A1A]"
                >
                  <Bell className="h-6 w-6 text-white" />
                </motion.div>
                <div className="min-w-0">
                  <h3
                    id="notif-prompt-title"
                    className="text-lg font-extrabold leading-tight text-[#1A1A1A]"
                  >
                    Turn on notifications?
                  </h3>
                  <p className="mt-1 text-sm leading-snug text-[#1A1A1A]/80">
                    Get pinged the moment new high-paying offers, bonus codes and
                    payouts drop. You can turn it off anytime.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={handleDismiss}
                  data-testid="notif-prompt-later"
                  className="rounded-xl border-[3px] border-[#1A1A1A] bg-white px-4 py-2 text-sm font-bold text-[#1A1A1A] shadow-[3px_3px_0_0_#1A1A1A] transition-transform hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_#1A1A1A] active:translate-y-0 active:shadow-[2px_2px_0_0_#1A1A1A]"
                >
                  Maybe later
                </button>
                <button
                  type="button"
                  onClick={handleYes}
                  disabled={busy}
                  data-testid="notif-prompt-yes"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border-[3px] border-[#1A1A1A] bg-[#00D1B2] px-4 py-2 text-sm font-extrabold text-[#1A1A1A] shadow-[4px_4px_0_0_#1A1A1A] transition-transform hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#1A1A1A] active:translate-y-0 active:shadow-[2px_2px_0_0_#1A1A1A] disabled:opacity-60"
                >
                  <Check className="h-4 w-4" />
                  {busy ? "Asking…" : "Yes, notify me"}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
