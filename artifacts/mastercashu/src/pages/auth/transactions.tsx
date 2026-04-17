import { useState } from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Gift,
  Users,
  Edit3,
  Settings2,
  Coins,
} from "lucide-react";
import { useListTransactions } from "@workspace/api-client-react";
import {
  PopPanel,
  PopInput,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "earn", label: "Earnings" },
  { value: "withdrawal", label: "Withdrawals" },
  { value: "bonus", label: "Bonuses" },
  { value: "referral", label: "Referrals" },
];

export default function Transactions() {
  const [type, setType] = useState<string>("all");
  const { data, isLoading } = useListTransactions(
    { page: 1, limit: 50, type: type === "all" ? undefined : type },
    { query: { enabled: true, queryKey: ["transactions-list", type] } as any },
  );

  const transactions = data?.transactions || [];

  const getIcon = (txType: string) => {
    switch (txType) {
      case "earn":
        return <ArrowUpRight className="h-5 w-5" />;
      case "withdrawal":
        return <ArrowDownRight className="h-5 w-5" />;
      case "bonus":
        return <Gift className="h-5 w-5" />;
      case "referral":
        return <Users className="h-5 w-5" />;
      case "adjustment":
        return <Edit3 className="h-5 w-5" />;
      default:
        return <Settings2 className="h-5 w-5" />;
    }
  };

  const getIconBg = (txType: string) => {
    switch (txType) {
      case "earn":
        return "bg-[#00D1B2] text-white";
      case "withdrawal":
        return "bg-[#FF5A5F] text-white";
      case "bonus":
        return "bg-[#FFD166] text-[#1A1A1A]";
      case "referral":
        return "bg-[#118AB2] text-white";
      case "adjustment":
        return "bg-[#FFD166] text-[#1A1A1A]";
      default:
        return "bg-white text-[#1A1A1A]";
    }
  };

  const statusColor = (status: string) => {
    if (status === "completed") return "mint" as const;
    if (status === "pending") return "yellow" as const;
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
        <PopHeading className="text-4xl md:text-5xl" accent="HISTORY">
          Coin
        </PopHeading>
        <p className="mt-2 text-[#1A1A1A]/70 font-semibold">
          View your complete earning and withdrawal history.
        </p>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          <div className="flex flex-col gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
              <PopInput placeholder="Search transactions..." className="pl-12" />
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <Filter className="h-4 w-4 text-[#1A1A1A]/70" />
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setType(f.value)}
                  className={`px-4 py-2 border-[3px] border-black rounded-full text-xs font-black uppercase tracking-wide transition-all ${
                    type === f.value
                      ? "bg-[#FF5A5F] text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] -translate-x-[1px] -translate-y-[1px]"
                      : "bg-white text-[#1A1A1A] shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:-translate-x-[1px] hover:-translate-y-[1px]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-20 w-full bg-[#FFFDF7] border-4 border-black rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <motion.div
                  key={tx.id}
                  whileHover={{ y: -2, x: -2 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="flex items-center justify-between p-4 rounded-xl bg-[#FFFDF7] border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:shadow-[6px_6px_0_0_rgba(0,0,0,1)] transition-shadow"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl border-[3px] border-black flex items-center justify-center shadow-[3px_3px_0_0_rgba(0,0,0,1)] ${getIconBg(tx.type)}`}
                    >
                      {getIcon(tx.type)}
                    </div>
                    <div>
                      <p className="font-black uppercase tracking-tight">{tx.description}</p>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1A1A]/60 mt-1">
                        <span>
                          {new Date(tx.createdAt).toLocaleDateString()}{" "}
                          {new Date(tx.createdAt).toLocaleTimeString()}
                        </span>
                        {tx.source && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-[#1A1A1A]/30" />
                            <span className="uppercase">{tx.source}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <div
                      className={`font-black text-lg flex items-center gap-1 ${
                        tx.type === "withdrawal" ? "text-[#FF5A5F]" : "text-[#00D1B2]"
                      }`}
                    >
                      <Coins className="h-4 w-4" />
                      {tx.type === "withdrawal" ? "-" : "+"}
                      {tx.coinAmount.toLocaleString()}
                    </div>
                    <PopBadge color={statusColor(tx.status)}>{tx.status}</PopBadge>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-20 h-20 rounded-full bg-[#FFFDF7] border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)] mb-4">
                <Wallet className="h-10 w-10 text-[#1A1A1A]/40" />
              </div>
              <p className="font-bold text-[#1A1A1A]/70">
                No transactions found for the selected filters.
              </p>
            </div>
          )}
        </PopPanel>
      </motion.div>
    </motion.div>
  );
}
