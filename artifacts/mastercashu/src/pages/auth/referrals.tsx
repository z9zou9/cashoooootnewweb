import { useState } from "react";
import { Users, Copy, CheckCircle2, TrendingUp } from "lucide-react";
import { useGetReferrals } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Referrals() {
  const { toast } = useToast();
  const { data, isLoading } = useGetReferrals({ query: { enabled: true } });
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (data?.referralLink) {
      navigator.clipboard.writeText(data.referralLink);
      setCopied(true);
      toast({
        title: "Copied to clipboard",
        description: "Your referral link is ready to share.",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Users className="h-8 w-8 text-blue-500" /> Referral Program
        </h1>
        <p className="text-muted-foreground mt-1">Invite friends and earn a lifetime commission on their earnings.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-xl bg-white/5 md:col-span-2" />
          <Skeleton className="h-32 rounded-xl bg-white/5" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="p-6 lg:col-span-2 bg-gradient-to-br from-blue-500/10 to-transparent border-blue-500/20">
            <h3 className="font-semibold text-lg mb-2">Your Referral Link</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Share this link with your friends. You'll earn {data?.commissionRate || 5}% of all their future offerwall earnings!
            </p>
            
            <div className="flex gap-2">
              <Input 
                value={data?.referralLink || ""} 
                readOnly 
                className="bg-background/50 border-white/10 font-mono text-primary"
              />
              <Button 
                onClick={handleCopy} 
                className="bg-blue-600 hover:bg-blue-700 text-white shrink-0"
              >
                {copied ? <CheckCircle2 className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                {copied ? "Copied!" : "Copy Link"}
              </Button>
            </div>
            
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                <div className="text-sm text-muted-foreground mb-1">Total Referrals</div>
                <div className="text-3xl font-bold text-white">{data?.totalReferrals || 0}</div>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                <div className="text-sm text-muted-foreground mb-1">Total Earned</div>
                <div className="text-3xl font-bold text-blue-400">{data?.totalEarnings?.toLocaleString() || 0}</div>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-500" /> How it works
            </h3>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 font-bold">1</div>
                <p>Share your unique referral link with friends, family, or followers.</p>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 font-bold">2</div>
                <p>They sign up and start completing offers on MasterCashu.</p>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 font-bold">3</div>
                <p>You instantly receive {data?.commissionRate || 5}% of their offerwall earnings forever. (This doesn't reduce their earnings!)</p>
              </li>
            </ul>
          </GlassCard>

          <div className="lg:col-span-3 mt-6">
            <h3 className="font-semibold text-lg mb-4">Your Friends</h3>
            <GlassCard className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/5">
                    <tr>
                      <th className="px-6 py-4 font-medium">User</th>
                      <th className="px-6 py-4 font-medium">Joined</th>
                      <th className="px-6 py-4 font-medium text-right">Earnings Generated</th>
                      <th className="px-6 py-4 font-medium text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.referrals && data.referrals.length > 0 ? (
                      data.referrals.map((ref) => (
                        <tr key={ref.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="px-6 py-4 font-medium text-white">{ref.username}</td>
                          <td className="px-6 py-4 text-muted-foreground">{new Date(ref.joinedAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-right font-mono text-emerald-400">+{ref.earnings}</td>
                          <td className="px-6 py-4 text-center">
                            <Badge variant="outline" className={ref.status === 'active' ? 'border-emerald-500/30 text-emerald-400' : 'border-gray-500/30 text-gray-400'}>
                              {ref.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                          You haven't referred anyone yet. Share your link to get started!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
