import { motion } from "framer-motion";
import { Bell, CheckCircle2, Info, AlertTriangle, Megaphone } from "lucide-react";
import { useListNotifications } from "@workspace/api-client-react";
import {
  PopPanel,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
  type PopColor,
} from "@/components/playful/primitives";

export default function Notifications() {
  const { data: notifications, isLoading } = useListNotifications({
    query: { enabled: true, queryKey: ["notifications-list"] } as any,
  });

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-5 w-5" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5" />;
      case "announcement":
        return <Megaphone className="h-5 w-5" />;
      default:
        return <Info className="h-5 w-5" />;
    }
  };

  const getAccent = (type: string): PopColor => {
    switch (type) {
      case "success":
        return "mint";
      case "warning":
        return "yellow";
      case "announcement":
        return "coral";
      default:
        return "cobalt";
    }
  };

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-4xl mx-auto"
    >
      <motion.div variants={popItemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <PopHeading className="text-3xl md:text-4xl flex items-center gap-3">
            <span className="inline-flex w-12 h-12 rounded-2xl bg-[#FFD166] border-4 border-black items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
              <Bell className="h-6 w-6 text-[#1A1A1A]" />
            </span>
            Notifications
          </PopHeading>
          <p className="text-[#1A1A1A]/70 font-semibold mt-2">
            Stay updated with your account activity and platform news.
          </p>
        </div>
        {notifications && notifications.length > 0 && (
          <PopBadge color="coral" rotate={-3}>
            {notifications.filter((n) => !n.read).length} Unread
          </PopBadge>
        )}
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-24 w-full rounded-xl border-4 border-black bg-[#FFFDF7] animate-pulse shadow-[4px_4px_0_0_rgba(0,0,0,1)]"
                />
              ))}
            </div>
          ) : notifications && notifications.length > 0 ? (
            <motion.div
              variants={popContainerVariants}
              initial="hidden"
              animate="show"
              className="space-y-4"
            >
              {notifications.map((notif) => {
                const accent = getAccent(notif.type);
                return (
                  <motion.div
                    key={notif.id}
                    variants={popItemVariants}
                    whileHover={{ y: -2, x: -2 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className={`p-4 rounded-xl border-[3px] border-black flex gap-4 bg-[#FFFDF7] shadow-[4px_4px_0_0_rgba(0,0,0,1)] ${
                      notif.read ? "opacity-70" : ""
                    }`}
                  >
                    <div
                      className={`shrink-0 w-10 h-10 rounded-xl border-[3px] border-black flex items-center justify-center shadow-[3px_3px_0_0_rgba(0,0,0,1)] ${
                        accent === "mint"
                          ? "bg-[#00D1B2] text-white"
                          : accent === "yellow"
                          ? "bg-[#FFD166] text-[#1A1A1A]"
                          : accent === "coral"
                          ? "bg-[#FF5A5F] text-white"
                          : "bg-[#118AB2] text-white"
                      }`}
                    >
                      {getIcon(notif.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-4">
                        <h3 className="font-black text-[#1A1A1A] uppercase tracking-tight">
                          {notif.title}
                        </h3>
                        <span className="text-xs font-bold text-[#1A1A1A]/60 shrink-0 whitespace-nowrap">
                          {new Date(notif.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm mt-1 leading-relaxed font-semibold text-[#1A1A1A]/70">
                        {notif.message}
                      </p>
                    </div>
                    {!notif.read && (
                      <div className="shrink-0 flex items-center">
                        <span className="w-3 h-3 rounded-full bg-[#FF5A5F] border-2 border-black" />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <div className="text-center py-20">
              <div className="inline-flex w-20 h-20 rounded-full bg-[#FFD166] border-4 border-black items-center justify-center shadow-[6px_6px_0_0_rgba(0,0,0,1)] mb-4">
                <Bell className="h-10 w-10 text-[#1A1A1A]" />
              </div>
              <p className="font-black uppercase text-lg tracking-tight text-[#1A1A1A]">
                All caught up!
              </p>
              <p className="text-[#1A1A1A]/70 font-semibold mt-1">
                You have no notifications right now.
              </p>
            </div>
          )}
        </PopPanel>
      </motion.div>
    </motion.div>
  );
}
