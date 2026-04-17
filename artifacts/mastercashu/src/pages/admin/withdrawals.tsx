import { useState } from "react";
import { Wallet, Check, X, Search } from "lucide-react";
import { useListWithdrawalsAdmin, useReviewWithdrawal } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AdminWithdrawals() {
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const { data, isLoading } = useListWithdrawalsAdmin({ page: 1, limit: 50, status: statusFilter === "all" ? undefined : statusFilter }, { query: { enabled: true } });
  const reviewWithdrawal = useReviewWithdrawal();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const withdrawals = data?.withdrawals || [];

  const handleReview = (id: number, status: "approved" | "rejected") => {
    reviewWithdrawal.mutate({ id, data: { status } }, {
      onSuccess: () => {
        toast({ title: `Withdrawal ${status}` });
        queryClient.invalidateQueries({ queryKey: ["/api/withdrawals/admin"] });
      }
    });
  };

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Wallet className="h-8 w-8 text-primary" /> Withdrawals Review
        </h1>
        <p className="text-muted-foreground mt-1">Review and process user withdrawal requests.</p>
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="w-full md:w-48">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-background/50 border-white/10">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent className="bg-background border-white/10">
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5 rounded-lg" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/5">
                <tr>
                  <th className="px-4 py-4 font-medium">User</th>
                  <th className="px-4 py-4 font-medium">Amount</th>
                  <th className="px-4 py-4 font-medium">Method & Account</th>
                  <th className="px-4 py-4 font-medium">Date</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 font-medium text-right">Review</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((w) => (
                  <tr key={w.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-4">
                      <div className="font-medium text-white">{w.username}</div>
                      <div className="text-xs text-muted-foreground">ID: {w.userId}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-mono font-bold text-amber-400">{w.coinAmount.toLocaleString()} C</div>
                      <div className="text-xs text-emerald-400 font-medium">~ ${w.amount.toFixed(2)}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="uppercase text-xs font-bold mb-1">{w.payoutMethod.replace('_', ' ')}</div>
                      <div className="text-muted-foreground truncate max-w-[200px]">{w.payoutAccount}</div>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground text-xs">
                      {new Date(w.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="outline" className={`
                        ${w.status === 'approved' ? 'border-emerald-500/30 text-emerald-400' : 
                          w.status === 'rejected' ? 'border-rose-500/30 text-rose-400' : 
                          w.status === 'processing' ? 'border-blue-500/30 text-blue-400' : 
                          'border-amber-500/30 text-amber-400'}
                      `}>
                        {w.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-right">
                      {w.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleReview(w.id, "approved")}
                            className="h-8 w-8 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                            title="Approve"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleReview(w.id, "rejected")}
                            className="h-8 w-8 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                            title="Reject"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {withdrawals.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No withdrawals found for the selected status.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
