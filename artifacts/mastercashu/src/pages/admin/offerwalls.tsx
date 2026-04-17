import { useState } from "react";
import { Target, Plus, Search, Edit2, Trash2 } from "lucide-react";
import { useListOfferwallsAdmin, useDeleteOfferwall } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminOfferwalls() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListOfferwallsAdmin({ query: { enabled: true } });
  const deleteOfferwall = useDeleteOfferwall();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const offerwalls = data?.offerwalls || [];
  const filtered = offerwalls.filter(w => w.name.toLowerCase().includes(search.toLowerCase()));

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this offerwall?")) {
      deleteOfferwall.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Offerwall deleted" });
          queryClient.invalidateQueries({ queryKey: ["/api/offerwalls/admin"] });
        }
      });
    }
  };

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <Target className="h-8 w-8 text-primary" /> Offerwalls
          </h1>
          <p className="text-muted-foreground mt-1">Manage earning partners and integrations.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-white">
          <Plus className="mr-2 h-4 w-4" /> Add Offerwall
        </Button>
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search offerwalls..." 
              className="pl-9 bg-background/50 border-white/10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full bg-white/5 rounded-lg" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/5">
                <tr>
                  <th className="px-4 py-4 font-medium">Provider</th>
                  <th className="px-4 py-4 font-medium">Integration</th>
                  <th className="px-4 py-4 font-medium">Priority</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((w) => (
                  <tr key={w.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-4">
                      <div className="font-medium text-white flex items-center gap-2">
                        {w.logo ? (
                          <img src={w.logo} alt={w.name} className="w-6 h-6 object-contain bg-white rounded-sm p-0.5" />
                        ) : (
                          <div className="w-6 h-6 rounded-sm bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">{w.name.charAt(0)}</div>
                        )}
                        {w.name}
                      </div>
                    </td>
                    <td className="px-4 py-4 uppercase text-xs tracking-wider text-muted-foreground">
                      {w.integrationType}
                    </td>
                    <td className="px-4 py-4 font-mono">
                      {w.displayPriority}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="outline" className={w.status ? 'border-emerald-500/30 text-emerald-400' : 'border-rose-500/30 text-rose-400'}>
                        {w.status ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(w.id)} className="h-8 w-8 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      No offerwalls found.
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
