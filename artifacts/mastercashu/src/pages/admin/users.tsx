import { useState } from "react";
import { Users, Search, MoreHorizontal, ShieldAlert, CheckCircle2, Ban } from "lucide-react";
import { useListUsers, useUpdateUser } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListUsers({ page: 1, limit: 50, search: search || undefined }, { query: { enabled: true } });
  const updateUser = useUpdateUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleStatusChange = (userId: number, status: "active" | "banned" | "suspended") => {
    updateUser.mutate({ id: userId, data: { status } }, {
      onSuccess: () => {
        toast({ title: "User updated", description: `User status changed to ${status}.` });
        queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      }
    });
  };

  const users = data?.users || [];

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Users className="h-8 w-8 text-primary" /> Manage Users
        </h1>
        <p className="text-muted-foreground mt-1">View, search, and manage all platform users.</p>
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by username or email..." 
              className="pl-9 bg-background/50 border-white/10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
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
                  <th className="px-4 py-4 font-medium">Balance</th>
                  <th className="px-4 py-4 font-medium">Role</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 font-medium">Joined</th>
                  <th className="px-4 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-4">
                      <div className="font-medium text-white">{u.username}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </td>
                    <td className="px-4 py-4 font-mono text-emerald-400">
                      {u.coinBalance.toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="outline" className={u.role === 'admin' ? 'border-primary/50 text-primary' : 'border-white/10 text-muted-foreground'}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="outline" className={`
                        ${u.status === 'active' ? 'border-emerald-500/30 text-emerald-400' : 
                          u.status === 'banned' ? 'border-rose-500/30 text-rose-400' : 
                          'border-amber-500/30 text-amber-400'}
                      `}>
                        {u.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-background border-white/10">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-white/10" />
                          {u.status !== 'active' && (
                            <DropdownMenuItem onClick={() => handleStatusChange(u.id, "active")} className="text-emerald-400 cursor-pointer focus:bg-emerald-500/10 focus:text-emerald-400">
                              <CheckCircle2 className="mr-2 h-4 w-4" /> Set Active
                            </DropdownMenuItem>
                          )}
                          {u.status !== 'suspended' && (
                            <DropdownMenuItem onClick={() => handleStatusChange(u.id, "suspended")} className="text-amber-400 cursor-pointer focus:bg-amber-500/10 focus:text-amber-400">
                              <ShieldAlert className="mr-2 h-4 w-4" /> Suspend
                            </DropdownMenuItem>
                          )}
                          {u.status !== 'banned' && (
                            <DropdownMenuItem onClick={() => handleStatusChange(u.id, "banned")} className="text-rose-400 cursor-pointer focus:bg-rose-500/10 focus:text-rose-400">
                              <Ban className="mr-2 h-4 w-4" /> Ban User
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
