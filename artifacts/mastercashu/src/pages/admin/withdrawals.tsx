import { useState } from "react";
import { motion } from "framer-motion";
import { Wallet, Check, X } from "lucide-react";
import { useListWithdrawalsAdmin, useReviewWithdrawal } from "@workspace/api-client-react";
import {
  PopPanel,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

export default function AdminWithdrawals() {
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const { data, isLoading } = useListWithdrawalsAdmin(
    {
      page: 1,
      status: statusFilter === "all" ? undefined : statusFilter,
    },
    { query: { enabled: true, queryKey: ["admin-withdrawals", statusFilter] } as any },
  );
  const reviewWithdrawal = useReviewWithdrawal();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const withdrawals = data?.withdrawals || [];

  const handleReview = (id: number, status: "approved" | "rejected") => {
    reviewWithdrawal.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          toast({ title: `Withdrawal ${status}` });
          queryClient.invalidateQueries({ queryKey: ["admin-withdrawals"] });
        },
      },
    );
  };

  const statusColor = (s: string) => {
    if (s === "approved") return "mint" as const;
    if (s === "rejected") return "coral" as const;
    if (s === "processing") return "cobalt" as const;
    return "yellow" as const;
  };

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants}>
        <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Review">
          <Wallet className="h-9 w-9 text-[#FF5A5F]" /> Withdrawals
        </PopHeading>
        <p className="text-[#1A1A1A]/70 font-semibold mt-2">Review and process user withdrawal requests.</p>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          <div className="flex flex-wrap gap-2 mb-6">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`border-[3px] border-black rounded-full px-4 py-2 text-xs font-black uppercase tracking-wide transition-all shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 ${
                  statusFilter === opt.value
                    ? "bg-[#FF5A5F] text-white"
                    : "bg-white text-[#1A1A1A]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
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
                    <th className="px-4 py-4 font-black tracking-wide">Amount</th>
                    <th className="px-4 py-4 font-black tracking-wide">Method & Account</th>
                    <th className="px-4 py-4 font-black tracking-wide">Date</th>
                    <th className="px-4 py-4 font-black tracking-wide">Status</th>
                    <th className="px-4 py-4 font-black tracking-wide text-right">Review</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawals.map((w, idx) => (
                    <tr
                      key={w.id}
                      className={`border-t-2 border-black hover:bg-[#FF5A5F]/15 transition-colors ${
                        idx % 2 === 0 ? "bg-[#FFFDF7]" : "bg-white"
                      }`}
                    >
                      <td className="px-4 py-4">
                        <div className="font-bold text-[#1A1A1A]">{w.username}</div>
                        <div className="text-xs text-[#1A1A1A]/60 font-medium">ID: {w.userId}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-mono font-black text-[#FFD166] bg-[#1A1A1A] inline-block px-2 py-0.5 rounded-md">
                          {w.coinAmount.toLocaleString()} C
                        </div>
                        <div className="text-xs text-[#00D1B2] font-bold mt-1">~ ${w.amount.toFixed(2)}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="uppercase text-xs font-black mb-1">
                          {w.payoutMethod.replace("_", " ")}
                        </div>
                        <div className="text-[#1A1A1A]/70 font-semibold truncate max-w-[200px]">
                          {w.payoutAccount}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#1A1A1A]/70 font-semibold text-xs">
                        {new Date(w.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-4">
                        <PopBadge color={statusColor(w.status)}>{w.status}</PopBadge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        {w.status === "pending" && (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleReview(w.id, "approved")}
                              title="Approve"
                              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-[#00D1B2] text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleReview(w.id, "rejected")}
                              title="Reject"
                              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-[#FF5A5F] text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {withdrawals.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#1A1A1A]/60 font-bold bg-[#FFFDF7]">
                        No withdrawals found for the selected status.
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
