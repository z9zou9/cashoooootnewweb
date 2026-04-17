import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Wallet,
  Check,
  X,
  Users,
  ChevronDown,
  Copy,
  CheckCircle2,
  Layers,
  List,
  Activity,
  Clock,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Globe,
  Monitor,
} from "lucide-react";
import {
  useListWithdrawalsAdmin,
  useListWithdrawalsAdminGrouped,
  useGetWithdrawalAccountDetail,
  useReviewWithdrawal,
} from "@workspace/api-client-react";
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

function statusColor(s: string) {
  if (s === "approved") return "mint" as const;
  if (s === "rejected") return "coral" as const;
  if (s === "processing") return "cobalt" as const;
  return "yellow" as const;
}

type RiskScore = "low" | "medium" | "high";

function RiskBadge({ score, flagCount }: { score?: RiskScore | null; flagCount?: number }) {
  if (!score) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border-[3px] border-black bg-white text-[10px] font-black uppercase tracking-wider text-[#1A1A1A]/50">
        <ShieldQuestion className="h-3 w-3" /> N/A
      </span>
    );
  }
  const config = {
    low: { bg: "bg-[#00D1B2]", text: "text-[#1A1A1A]", Icon: ShieldCheck },
    medium: { bg: "bg-[#FFD166]", text: "text-[#1A1A1A]", Icon: ShieldAlert },
    high: { bg: "bg-[#FF5A5F]", text: "text-white", Icon: ShieldAlert },
  }[score];
  const Icon = config.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border-[3px] border-black ${config.bg} ${config.text} text-[10px] font-black uppercase tracking-wider shadow-[2px_2px_0_0_rgba(0,0,0,1)]`}
    >
      <Icon className="h-3 w-3" />
      {score}
      {typeof flagCount === "number" && flagCount > 0 && (
        <span className="ml-0.5 font-mono">·{flagCount}</span>
      )}
    </span>
  );
}

function shortAddr(s: string) {
  if (!s) return "—";
  if (s.length <= 18) return s;
  return `${s.slice(0, 8)}…${s.slice(-6)}`;
}

function fmtDate(d: string) {
  return new Date(d).toLocaleString();
}

function fmtDuration(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (ms < 0 || isNaN(ms)) return "—";
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  const days = Math.floor(h / 24);
  return `${days}d ${h % 24}h`;
}

export default function AdminWithdrawals() {
  const [viewMode, setViewMode] = useState<"grouped" | "flat">("grouped");
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [openAccount, setOpenAccount] = useState<string | null>(null);
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null);

  const { data: groupedData, isLoading: groupedLoading } = useListWithdrawalsAdminGrouped(
    { status: statusFilter === "all" ? undefined : statusFilter },
    { query: { enabled: viewMode === "grouped", queryKey: ["admin-withdrawals-grouped", statusFilter] } as any },
  );

  const { data: flatData, isLoading: flatLoading } = useListWithdrawalsAdmin(
    { page: 1, status: statusFilter === "all" ? undefined : statusFilter },
    { query: { enabled: viewMode === "flat", queryKey: ["admin-withdrawals", statusFilter] } as any },
  );

  const reviewWithdrawal = useReviewWithdrawal();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleReview = (id: number, status: "approved" | "rejected") => {
    reviewWithdrawal.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          toast({ title: `Withdrawal ${status}` });
          queryClient.invalidateQueries({ queryKey: ["admin-withdrawals"] });
          queryClient.invalidateQueries({ queryKey: ["admin-withdrawals-grouped"] });
          queryClient.invalidateQueries({ queryKey: ["admin-account-detail"] });
        },
      },
    );
  };

  const copyAddr = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopiedAddr(addr);
    setTimeout(() => setCopiedAddr((c) => (c === addr ? null : c)), 1800);
  };

  const groups = groupedData || [];
  const flat = flatData?.withdrawals || [];

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants} className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Review">
            <Wallet className="h-9 w-9 text-[#FF5A5F]" /> Withdrawals
          </PopHeading>
          <p className="text-[#1A1A1A]/70 font-semibold mt-2">
            Group requests by wallet address to spot multi-account payouts.
          </p>
        </div>

        <div className="inline-flex rounded-full border-[3px] border-black bg-white shadow-[4px_4px_0_0_rgba(0,0,0,1)] p-1 self-start">
          {(
            [
              { v: "grouped", label: "Grouped", Icon: Layers },
              { v: "flat", label: "Flat", Icon: List },
            ] as const
          ).map(({ v, label, Icon }) => (
            <button
              key={v}
              onClick={() => setViewMode(v)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-black uppercase tracking-wide transition-colors ${
                viewMode === v ? "bg-[#1A1A1A] text-white" : "text-[#1A1A1A] hover:bg-[#FFFDF7]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <div className="flex flex-wrap gap-2 mb-4">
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

        {viewMode === "grouped" ? (
          <GroupedView
            groups={groups}
            isLoading={groupedLoading}
            onOpen={(addr) => setOpenAccount(addr)}
            onCopy={copyAddr}
            copiedAddr={copiedAddr}
          />
        ) : (
          <FlatView
            withdrawals={flat}
            isLoading={flatLoading}
            onReview={handleReview}
          />
        )}
      </motion.div>

      <AccountDetailDialog
        account={openAccount}
        onClose={() => setOpenAccount(null)}
        onReview={handleReview}
      />
    </motion.div>
  );
}

function GroupedView({
  groups,
  isLoading,
  onOpen,
  onCopy,
  copiedAddr,
}: {
  groups: any[];
  isLoading: boolean;
  onOpen: (addr: string) => void;
  onCopy: (addr: string) => void;
  copiedAddr: string | null;
}) {
  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-40 rounded-2xl border-[4px] border-black bg-white animate-pulse" />
        ))}
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <PopPanel color="white" shadow={6} rounded="2xl" className="p-8 text-center">
        <p className="font-black text-[#1A1A1A]/60 uppercase tracking-wide">
          No withdrawals match this filter.
        </p>
      </PopPanel>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {groups.map((g) => {
        const isMulti = g.accountCount > 1;
        return (
          <motion.div
            key={g.payoutAccount}
            whileHover={{ y: -3 }}
            className={`rounded-2xl border-[4px] border-black overflow-hidden shadow-[5px_5px_0_0_rgba(0,0,0,1)] ${
              isMulti ? "bg-[#FFD166]" : "bg-white"
            }`}
          >
            <div className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-[3px] border-black font-black text-xs uppercase tracking-wide shadow-[2px_2px_0_0_rgba(0,0,0,1)] ${
                      isMulti ? "bg-[#FF5A5F] text-white" : "bg-[#00D1B2] text-[#1A1A1A]"
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    {g.accountCount} {g.accountCount === 1 ? "Account" : "Accounts"}
                  </div>
                  <PopBadge color="cobalt">{g.payoutMethod.replace(/_/g, " ")}</PopBadge>
                </div>
                {g.pendingCount > 0 && <PopBadge color="yellow">{g.pendingCount} pending</PopBadge>}
              </div>

              <div>
                <div className="text-[10px] font-black uppercase tracking-wider text-[#1A1A1A]/60 mb-1">
                  Wallet / Account
                </div>
                <div className="flex items-center gap-2">
                  <div
                    title={g.payoutAccount}
                    className="font-mono font-black text-[#1A1A1A] bg-white border-[3px] border-black px-2.5 py-1 rounded-md flex-1 truncate"
                  >
                    {shortAddr(g.payoutAccount)}
                  </div>
                  <button
                    onClick={() => onCopy(g.payoutAccount)}
                    aria-label="Copy address"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-md border-[3px] border-black bg-white shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                  >
                    {copiedAddr === g.payoutAccount ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#00D1B2]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <Stat label="Withdrawals" value={String(g.withdrawalCount)} />
                <Stat label="Coins" value={Math.round(g.totalCoins).toLocaleString()} />
                <Stat label="USD" value={`$${g.totalUsd.toFixed(2)}`} />
              </div>

              <button
                onClick={() => onOpen(g.payoutAccount)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-[3px] border-black bg-[#1A1A1A] text-white py-2.5 font-black uppercase tracking-wide text-xs shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
              >
                Review accounts & offers
                <ChevronDown className="h-4 w-4 -rotate-90" />
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border-[3px] border-black bg-[#FFFDF7] py-2">
      <div className="text-[9px] font-black uppercase tracking-wider text-[#1A1A1A]/60">{label}</div>
      <div className="text-sm font-black text-[#1A1A1A]">{value}</div>
    </div>
  );
}

function FlatView({
  withdrawals,
  isLoading,
  onReview,
}: {
  withdrawals: any[];
  isLoading: boolean;
  onReview: (id: number, status: "approved" | "rejected") => void;
}) {
  return (
    <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 w-full rounded-xl bg-[#FFFDF7] border-4 border-black animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto border-4 border-black rounded-xl">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-[#1A1A1A] text-white">
              <tr>
                <th className="px-4 py-4 font-black">User</th>
                <th className="px-4 py-4 font-black">Amount</th>
                <th className="px-4 py-4 font-black">Method & Account</th>
                <th className="px-4 py-4 font-black">Risk</th>
                <th className="px-4 py-4 font-black">Date</th>
                <th className="px-4 py-4 font-black">Status</th>
                <th className="px-4 py-4 font-black text-right">Review</th>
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
                  <td className="px-4 py-4">
                    <RiskBadge score={w.risk?.score} flagCount={w.risk?.flagCount} />
                  </td>
                  <td className="px-4 py-4 text-[#1A1A1A]/70 font-semibold text-xs">
                    {fmtDate(w.createdAt)}
                  </td>
                  <td className="px-4 py-4">
                    <PopBadge color={statusColor(w.status)}>{w.status}</PopBadge>
                  </td>
                  <td className="px-4 py-4 text-right">
                    {w.status === "pending" && (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => onReview(w.id, "approved")}
                          title="Approve"
                          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-[#00D1B2] text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onReview(w.id, "rejected")}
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
                  <td colSpan={7} className="px-4 py-8 text-center text-[#1A1A1A]/60 font-bold bg-[#FFFDF7]">
                    No withdrawals match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </PopPanel>
  );
}

function AccountDetailDialog({
  account,
  onClose,
  onReview,
}: {
  account: string | null;
  onClose: () => void;
  onReview: (id: number, status: "approved" | "rejected") => void;
}) {
  const open = !!account;
  const [expandedUser, setExpandedUser] = useState<number | null>(null);

  const { data, isLoading } = useGetWithdrawalAccountDetail(
    { account: account || "" },
    { query: { enabled: open, queryKey: ["admin-account-detail", account] } as any },
  );

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 p-3 sm:p-4 focus:outline-none"
        >
          <div className="rounded-2xl sm:rounded-3xl border-[4px] border-black bg-[#FFFDF7] shadow-[8px_8px_0_0_rgba(0,0,0,1)] max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-5 sm:px-7 py-4 border-b-[3px] border-black bg-[#FFD166] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <DialogPrimitive.Title className="text-lg sm:text-2xl font-black uppercase tracking-tight">
                  Wallet Review
                </DialogPrimitive.Title>
                <div className="font-mono text-xs sm:text-sm font-black text-[#1A1A1A] mt-1 break-all">
                  {account}
                </div>
              </div>
              <DialogPrimitive.Close
                aria-label="Close"
                className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
              >
                <X className="h-4 w-4" />
              </DialogPrimitive.Close>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {isLoading || !data ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 rounded-xl border-[3px] border-black bg-white animate-pulse" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <Stat label="Accounts" value={String(data.accountCount)} />
                    <Stat label="Withdrawals" value={String(data.withdrawalCount)} />
                    <Stat label="Total Coins" value={Math.round(data.totalCoins).toLocaleString()} />
                    <Stat label="Total USD" value={`$${data.totalUsd.toFixed(2)}`} />
                  </div>

                  <div className="space-y-3">
                    {data.users.map((u: any) => {
                      const isOpen = expandedUser === u.userId;
                      return (
                        <div
                          key={u.userId}
                          className="rounded-xl border-[3px] border-black bg-white overflow-hidden"
                        >
                          <button
                            onClick={() => setExpandedUser(isOpen ? null : u.userId)}
                            className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FFFDF7] transition-colors text-left"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-black text-[#1A1A1A] truncate">{u.username}</span>
                                <PopBadge color={u.status === "active" ? "mint" : "coral"}>
                                  {u.status}
                                </PopBadge>
                                <span className="text-xs text-[#1A1A1A]/60 font-semibold">
                                  ID {u.userId}
                                </span>
                              </div>
                              <div className="text-xs text-[#1A1A1A]/70 font-semibold truncate">
                                {u.email}
                              </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <div className="hidden sm:block text-right">
                                <div className="text-[10px] font-black uppercase tracking-wider text-[#1A1A1A]/60">
                                  Withdrawn
                                </div>
                                <div className="font-mono font-black text-[#1A1A1A]">
                                  ${u.totalUsd.toFixed(2)}
                                </div>
                              </div>
                              <PopBadge color="cobalt">
                                {u.conversions.length} offer{u.conversions.length === 1 ? "" : "s"}
                              </PopBadge>
                              <ChevronDown
                                className={`h-5 w-5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                              />
                            </div>
                          </button>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden border-t-[3px] border-black"
                              >
                                <UserDetailBody user={u} onReview={onReview} />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function UserDetailBody({
  user,
  onReview,
}: {
  user: any;
  onReview: (id: number, status: "approved" | "rejected") => void;
}) {
  return (
    <div className="bg-[#FFFDF7] p-4 space-y-4">
      <div>
        <SectionHeading icon={Wallet} label="Withdrawals from this user" />
        <div className="space-y-2">
          {user.withdrawals.map((w: any) => (
            <div
              key={w.id}
              className="rounded-lg border-[3px] border-black bg-white px-3 py-2 flex flex-col gap-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-black text-[#FFD166] bg-[#1A1A1A] px-2 py-0.5 rounded">
                  {w.coinAmount.toLocaleString()} C
                </span>
                <span className="text-xs font-black text-[#00D1B2]">${w.amount.toFixed(2)}</span>
                <PopBadge color={statusColor(w.status)}>{w.status}</PopBadge>
                <span className="text-xs font-semibold text-[#1A1A1A]/60">{fmtDate(w.createdAt)}</span>
              </div>
              {w.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => onReview(w.id, "approved")}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-md border-[3px] border-black bg-[#00D1B2] text-white shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                    title="Approve"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onReview(w.id, "rejected")}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-md border-[3px] border-black bg-[#FF5A5F] text-white shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                    title="Reject"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              </div>
              <WithdrawalRiskPanel withdrawalId={w.id} />
            </div>
          ))}
        </div>
      </div>

      <div>
        <SectionHeading icon={Activity} label={`All offers completed (${user.conversions.length})`} />
        {user.conversions.length === 0 ? (
          <div className="rounded-lg border-[3px] border-dashed border-black/40 bg-white px-3 py-4 text-center text-xs font-bold text-[#1A1A1A]/60">
            No offer history for this account.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border-[3px] border-black">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#1A1A1A] text-white text-[10px] uppercase">
                <tr>
                  <th className="px-3 py-2 font-black">Offer / Wall</th>
                  <th className="px-3 py-2 font-black">Reward</th>
                  <th className="px-3 py-2 font-black">Status</th>
                  <th className="px-3 py-2 font-black">
                    <div className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Started
                    </div>
                  </th>
                  <th className="px-3 py-2 font-black">
                    <div className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Ended
                    </div>
                  </th>
                  <th className="px-3 py-2 font-black">Duration</th>
                </tr>
              </thead>
              <tbody>
                {user.conversions.map((c: any, idx: number) => (
                  <tr
                    key={c.id}
                    className={`border-t-2 border-black ${idx % 2 === 0 ? "bg-[#FFFDF7]" : "bg-white"}`}
                  >
                    <td className="px-3 py-2">
                      <div className="font-black text-[#1A1A1A] flex items-center gap-1">
                        {c.offerwallName || "—"}
                        <ExternalLink className="h-3 w-3 text-[#1A1A1A]/40" />
                      </div>
                      {c.offerId && (
                        <div className="font-mono text-[10px] text-[#1A1A1A]/50">{c.offerId}</div>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="font-mono font-black text-[#FFD166] bg-[#1A1A1A] inline-block px-1.5 py-0.5 rounded">
                        {Math.round(c.coinsAwarded).toLocaleString()} C
                      </div>
                      <div className="text-[10px] text-[#00D1B2] font-bold">${c.usdValue.toFixed(2)}</div>
                    </td>
                    <td className="px-3 py-2">
                      <PopBadge color={statusColor(c.status)}>{c.status}</PopBadge>
                    </td>
                    <td className="px-3 py-2 text-[#1A1A1A]/70 font-semibold whitespace-nowrap">
                      {fmtDate(c.startedAt)}
                    </td>
                    <td className="px-3 py-2 text-[#1A1A1A]/70 font-semibold whitespace-nowrap">
                      {fmtDate(c.endedAt)}
                    </td>
                    <td className="px-3 py-2 font-mono font-black text-[#118AB2]">
                      {fmtDuration(c.startedAt, c.endedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

type RiskFlag = { code: string; label: string; severity: "low" | "medium" | "high"; detail?: string };
type RiskReport = {
  score: RiskScore;
  points: number;
  flags: RiskFlag[];
  ip: string | null;
  userAgent: string | null;
  registrationIp: string | null;
  lastLoginIp: string | null;
  accountAgeHours: number;
  matchingAccounts: Array<{ userId: number; username: string; email: string; matchedOn: string[] }>;
  payoutAccountChanged: boolean;
  previousPayoutAccount: string | null;
  earningsLast24h: number;
  earningsLast7d: number;
};

function getApiBase() {
  const base = (import.meta.env.VITE_API_URL as string | undefined) || "/api";
  return base.replace(/\/$/, "");
}

function WithdrawalRiskPanel({ withdrawalId }: { withdrawalId: number }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<RiskReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || data || loading) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    const token = localStorage.getItem("mastercashu_token");
    fetch(`${getApiBase()}/withdrawals/admin/${withdrawalId}/risk`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((j: RiskReport) => {
        if (!cancelled) setData(j);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, withdrawalId, data, loading]);

  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-[#1A1A1A]/70 hover:text-[#FF5A5F]"
      >
        <ShieldAlert className="h-3.5 w-3.5" />
        {open ? "Hide risk detail" : "Show risk detail"}
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-lg border-[3px] border-black bg-[#FFFDF7] p-3 space-y-3">
              {loading && (
                <div className="h-24 rounded-md border-[3px] border-black bg-white animate-pulse" />
              )}
              {error && (
                <div className="text-xs font-bold text-[#FF5A5F]">Failed to load risk: {error}</div>
              )}
              {data && (
                <>
                  <div className="flex items-center gap-2 flex-wrap">
                    <RiskBadge score={data.score} flagCount={data.flags.length} />
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#1A1A1A]/60">
                      Score points: {data.points}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#1A1A1A]/60">
                      Account age: {Math.max(1, Math.round(data.accountAgeHours))}h
                    </span>
                  </div>

                  {data.flags.length > 0 ? (
                    <ul className="space-y-1.5">
                      {data.flags.map((f) => (
                        <li
                          key={f.code}
                          className={`flex items-start gap-2 rounded-md border-[3px] border-black px-2.5 py-1.5 text-xs font-bold ${
                            f.severity === "high"
                              ? "bg-[#FF5A5F]/15"
                              : f.severity === "medium"
                                ? "bg-[#FFD166]/30"
                                : "bg-white"
                          }`}
                        >
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="text-[#1A1A1A]">{f.label}</div>
                            {f.detail && (
                              <div className="font-mono text-[10px] text-[#1A1A1A]/60 mt-0.5 break-all">
                                {f.detail}
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="rounded-md border-[3px] border-dashed border-[#00D1B2] bg-[#00D1B2]/10 px-2.5 py-1.5 text-xs font-bold text-[#1A1A1A]/70">
                      No risk flags raised.
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <RiskKv icon={Globe} label="Withdraw IP" value={data.ip || "—"} mono />
                    <RiskKv icon={Globe} label="Login IP" value={data.lastLoginIp || "—"} mono />
                    <RiskKv icon={Globe} label="Reg IP" value={data.registrationIp || "—"} mono />
                    <RiskKv
                      icon={Monitor}
                      label="User Agent"
                      value={data.userAgent || "—"}
                      mono
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <RiskKv
                      label="Earnings 24h"
                      value={`$${data.earningsLast24h.toFixed(2)}`}
                    />
                    <RiskKv label="Earnings 7d" value={`$${data.earningsLast7d.toFixed(2)}`} />
                  </div>

                  {data.payoutAccountChanged && (
                    <div className="rounded-md border-[3px] border-black bg-[#FF5A5F]/15 px-2.5 py-1.5 text-xs font-bold">
                      <div className="text-[10px] font-black uppercase tracking-wider text-[#1A1A1A]/60">
                        Previous payout
                      </div>
                      <div className="font-mono break-all">{data.previousPayoutAccount}</div>
                    </div>
                  )}

                  {data.matchingAccounts.length > 0 && (
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-wider text-[#1A1A1A]/60 mb-1">
                        Other accounts on the same IP ({data.matchingAccounts.length})
                      </div>
                      <ul className="space-y-1">
                        {data.matchingAccounts.map((m) => (
                          <li
                            key={m.userId}
                            className="rounded-md border-[3px] border-black bg-white px-2 py-1 text-xs font-bold flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0 flex-1 truncate">
                              <span className="text-[#1A1A1A]">{m.username}</span>
                              <span className="text-[#1A1A1A]/60 font-semibold ml-2">
                                ID {m.userId} · {m.email}
                              </span>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              {m.matchedOn.map((x) => (
                                <span
                                  key={x}
                                  className="px-1.5 py-0.5 rounded border-[2px] border-black bg-[#FFD166] text-[9px] font-black uppercase"
                                >
                                  {x.replace("_", " ")}
                                </span>
                              ))}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RiskKv({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon?: any;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-md border-[3px] border-black bg-white px-2 py-1.5">
      <div className="text-[9px] font-black uppercase tracking-wider text-[#1A1A1A]/60 inline-flex items-center gap-1">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </div>
      <div className={`text-[#1A1A1A] ${mono ? "font-mono" : "font-bold"} text-xs break-all`}>
        {value}
      </div>
    </div>
  );
}

function SectionHeading({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 mb-2">
      <div className="h-7 w-7 inline-flex items-center justify-center rounded-md border-[3px] border-black bg-[#FF5A5F] text-white shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <h3 className="font-black uppercase tracking-tight text-sm">{label}</h3>
    </div>
  );
}
