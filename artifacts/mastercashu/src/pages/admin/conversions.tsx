import { useState } from "react";
import { motion } from "framer-motion";
import { Activity, Search } from "lucide-react";
import { useListConversions } from "@workspace/api-client-react";
import {
  PopPanel,
  PopInput,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "reversed", label: "Reversed" },
  { value: "chargeback", label: "Chargeback" },
];

export default function AdminConversions() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data, isLoading } = useListConversions(
    { page: 1, status: statusFilter === "all" ? undefined : statusFilter },
    { query: { enabled: true, queryKey: ["admin-conversions", statusFilter] } as any },
  );

  const conversions = data?.conversions || [];

  const statusColor = (s: string) => {
    if (s === "approved") return "mint" as const;
    if (s === "pending") return "yellow" as const;
    return "coral" as const;
  };

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants}>
        <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Tracking">
          <Activity className="h-9 w-9 text-[#FF5A5F]" /> Conversions
        </PopHeading>
        <p className="text-[#1A1A1A]/70 font-semibold mt-2">
          Monitor real-time offerwall completions and tracking logs.
        </p>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
              <PopInput placeholder="Search by user or offer..." className="pl-12" />
            </div>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setStatusFilter(opt.value)}
                  className={`border-[3px] border-black rounded-full px-4 py-2 text-xs font-black uppercase tracking-wide transition-all shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 ${
                    statusFilter === opt.value ? "bg-[#FF5A5F] text-white" : "bg-white text-[#1A1A1A]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-16 w-full rounded-xl bg-[#FFFDF7] border-4 border-black animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto border-4 border-black rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-[#1A1A1A] text-white">
                  <tr>
                    <th className="px-4 py-4 font-black tracking-wide">User</th>
                    <th className="px-4 py-4 font-black tracking-wide">Offerwall / Offer</th>
                    <th className="px-4 py-4 font-black tracking-wide">Reward</th>
                    <th className="px-4 py-4 font-black tracking-wide">USD Value</th>
                    <th className="px-4 py-4 font-black tracking-wide">Date</th>
                    <th className="px-4 py-4 font-black tracking-wide text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {conversions.map((c, idx) => (
                    <tr
                      key={c.id}
                      className={`border-t-2 border-black hover:bg-[#FF5A5F]/15 transition-colors ${
                        idx % 2 === 0 ? "bg-[#FFFDF7]" : "bg-white"
                      }`}
                    >
                      <td className="px-4 py-4">
                        <div className="font-bold text-[#1A1A1A]">{c.username}</div>
                        <div className="text-xs text-[#1A1A1A]/60 font-medium">ID: {c.userId}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-bold">{c.offerwallName}</div>
                        {c.offerId && (
                          <div className="text-xs text-[#1A1A1A]/60 truncate max-w-[150px] font-medium">
                            Ref: {c.offerId}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 font-mono font-black text-[#00D1B2]">
                        +{c.coinsAwarded.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 font-mono font-bold text-[#1A1A1A]/70">
                        ${c.usdValue.toFixed(4)}
                      </td>
                      <td className="px-4 py-4 text-[#1A1A1A]/70 font-semibold text-xs">
                        {new Date(c.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <PopBadge color={statusColor(c.status)}>{c.status}</PopBadge>
                      </td>
                    </tr>
                  ))}
                  {conversions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#1A1A1A]/60 font-bold bg-[#FFFDF7]">
                        No conversions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </PopPanel>
      </motion.div>
    </motion.div>
  );
}
