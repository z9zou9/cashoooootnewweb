import { useState } from "react";
import { Wallet, Search, Filter, ArrowUpRight, ArrowDownRight, Gift, Users, Edit3, Settings2 } from "lucide-react";
import { useListTransactions } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export default function Transactions() {
  const [type, setType] = useState<string>("all");
  const { data, isLoading } = useListTransactions({ page: 1, limit: 50, type: type === "all" ? undefined : type }, { query: { enabled: true } });

  const transactions = data?.transactions || [];

  const getIcon = (txType: string) => {
    switch (txType) {
      case "earn": return <ArrowUpRight className="h-4 w-4" />;
      case "withdrawal": return <ArrowDownRight className="h-4 w-4" />;
      case "bonus": return <Gift className="h-4 w-4" />;
      case "referral": return <Users className="h-4 w-4" />;
      case "adjustment": return <Edit3 className="h-4 w-4" />;
      default: return <Settings2 className="h-4 w-4" />;
    }
  };

  const getColorClass = (txType: string) => {
    switch (txType) {
      case "earn": return "text-emerald-400 bg-emerald-500/10";
      case "withdrawal": return "text-rose-400 bg-rose-500/10";
      case "bonus": return "text-yellow-400 bg-yellow-500/10";
      case "referral": return "text-blue-400 bg-blue-500/10";
      case "adjustment": return "text-purple-400 bg-purple-500/10";
      default: return "text-gray-400 bg-gray-500/10";
    }
  };

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <Wallet className="h-8 w-8 text-primary" /> Transactions
          </h1>
          <p className="text-muted-foreground mt-1">View your complete earning and withdrawal history.</p>
        </div>
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search transactions..." 
              className="pl-9 bg-background/50 border-white/10"
            />
          </div>
          <div className="w-full md:w-48">
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="bg-background/50 border-white/10">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Filter by type" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-background border-white/10">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="earn">Earnings</SelectItem>
                <SelectItem value="withdrawal">Withdrawals</SelectItem>
                <SelectItem value="bonus">Bonuses</SelectItem>
                <SelectItem value="referral">Referrals</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5 rounded-lg" />)}
          </div>
        ) : transactions.length > 0 ? (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${getColorClass(tx.type)}`}>
                    {getIcon(tx.type)}
                  </div>
                  <div>
                    <p className="font-medium text-white">{tx.description}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString()}</span>
                      {tx.source && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-white/20" />
                          <span>{tx.source}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <div className={`font-mono font-bold ${
                    tx.type === 'withdrawal' ? 'text-rose-400' : 'text-emerald-400'
                  }`}>
                    {tx.type === 'withdrawal' ? '-' : '+'}{tx.coinAmount.toLocaleString()}
                  </div>
                  <Badge variant="outline" className={`text-[10px] uppercase ${
                    tx.status === 'completed' ? 'border-emerald-500/30 text-emerald-400' :
                    tx.status === 'pending' ? 'border-amber-500/30 text-amber-400' :
                    'border-rose-500/30 text-rose-400'
                  }`}>
                    {tx.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Wallet className="h-12 w-12 opacity-20 mx-auto mb-4" />
            <p>No transactions found for the selected filters.</p>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
