import { useState } from "react";
import { Activity, Search, Filter } from "lucide-react";
import { useListConversions } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AdminConversions() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data, isLoading } = useListConversions({ page: 1, limit: 50, status: statusFilter === "all" ? undefined : statusFilter }, { query: { enabled: true } });

  const conversions = data?.conversions || [];

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Activity className="h-8 w-8 text-primary" /> Conversions
        </h1>
        <p className="text-muted-foreground mt-1">Monitor real-time offerwall completions and tracking logs.</p>
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by user or offer..." 
              className="pl-9 bg-background/50 border-white/10"
            />
          </div>
          <div className="w-full md:w-48">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-background/50 border-white/10">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent className="bg-background border-white/10">
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="reversed">Reversed</SelectItem>
                <SelectItem value="chargeback">Chargeback</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5 rounded-lg" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/5">
                <tr>
                  <th className="px-4 py-4 font-medium">User</th>
                  <th className="px-4 py-4 font-medium">Offerwall / Offer</th>
                  <th className="px-4 py-4 font-medium">Reward</th>
                  <th className="px-4 py-4 font-medium">USD Value</th>
                  <th className="px-4 py-4 font-medium">Date</th>
                  <th className="px-4 py-4 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {conversions.map((c) => (
                  <tr key={c.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-4">
                      <div className="font-medium text-white">{c.username}</div>
                      <div className="text-xs text-muted-foreground">ID: {c.userId}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-medium">{c.offerwallName}</div>
                      {c.offerId && <div className="text-xs text-muted-foreground truncate max-w-[150px]">Ref: {c.offerId}</div>}
                    </td>
                    <td className="px-4 py-4 font-mono font-bold text-emerald-400">
                      +{c.coinsAwarded.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 font-mono text-muted-foreground">
                      ${c.usdValue.toFixed(4)}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground text-xs">
                      {new Date(c.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Badge variant="outline" className={`
                        ${c.status === 'approved' ? 'border-emerald-500/30 text-emerald-400' : 
                          c.status === 'pending' ? 'border-amber-500/30 text-amber-400' : 
                          'border-rose-500/30 text-rose-400'}
                      `}>
                        {c.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {conversions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No conversions found.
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
