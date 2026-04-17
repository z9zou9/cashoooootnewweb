import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Search, MoreHorizontal, ShieldAlert, CheckCircle2, Ban } from "lucide-react";
import { useListUsers, useUpdateUser } from "@workspace/api-client-react";
import {
  PopPanel,
  PopInput,
  PopBadge,
  PopButton,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminUsers() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListUsers(
    { page: 1, limit: 50, search: search || undefined },
    { query: { enabled: true, queryKey: ["admin-users", search] } as any },
  );
  const updateUser = useUpdateUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleStatusChange = (userId: number, status: "active" | "banned" | "suspended") => {
    updateUser.mutate(
      { id: userId, data: { status } },
      {
        onSuccess: () => {
          toast({ title: "User updated", description: `User status changed to ${status}.` });
          queryClient.invalidateQueries({ queryKey: ["admin-users"] });
        },
      },
    );
  };

  const users = data?.users || [];

  const statusColor = (status: string) => {
    if (status === "active") return "mint" as const;
    if (status === "banned") return "coral" as const;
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
        <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Users">
          <Users className="h-9 w-9 text-[#FF5A5F]" /> Manage
        </PopHeading>
        <p className="text-[#1A1A1A]/70 font-semibold mt-2">View, search, and manage all platform users.</p>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
              <PopInput
                placeholder="Search by username or email..."
                className="pl-12"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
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
                    <th className="px-4 py-4 font-black tracking-wide">Balance</th>
                    <th className="px-4 py-4 font-black tracking-wide">Role</th>
                    <th className="px-4 py-4 font-black tracking-wide">Status</th>
                    <th className="px-4 py-4 font-black tracking-wide">Joined</th>
                    <th className="px-4 py-4 font-black tracking-wide text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, idx) => (
                    <tr
                      key={u.id}
                      className={`border-t-2 border-black hover:bg-[#FF5A5F]/15 transition-colors ${
                        idx % 2 === 0 ? "bg-[#FFFDF7]" : "bg-white"
                      }`}
                    >
                      <td className="px-4 py-4">
                        <div className="font-bold text-[#1A1A1A]">{u.username}</div>
                        <div className="text-xs text-[#1A1A1A]/60 font-medium">{u.email}</div>
                      </td>
                      <td className="px-4 py-4 font-mono font-black text-[#00D1B2]">
                        {u.coinBalance.toLocaleString()}
                      </td>
                      <td className="px-4 py-4">
                        <PopBadge color={u.role === "admin" ? "coral" : "cream"}>{u.role}</PopBadge>
                      </td>
                      <td className="px-4 py-4">
                        <PopBadge color={statusColor(u.status)}>{u.status}</PopBadge>
                      </td>
                      <td className="px-4 py-4 text-[#1A1A1A]/70 font-semibold text-xs">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="bg-[#FFFDF7] border-4 border-black rounded-xl shadow-[6px_6px_0_0_rgba(0,0,0,1)] font-bold"
                          >
                            <DropdownMenuLabel className="uppercase text-xs">Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-black/20" />
                            {u.status !== "active" && (
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(u.id, "active")}
                                className="cursor-pointer focus:bg-[#00D1B2]/30"
                              >
                                <CheckCircle2 className="mr-2 h-4 w-4 text-[#00D1B2]" /> Set Active
                              </DropdownMenuItem>
                            )}
                            {u.status !== "suspended" && (
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(u.id, "suspended")}
                                className="cursor-pointer focus:bg-[#FFD166]/40"
                              >
                                <ShieldAlert className="mr-2 h-4 w-4 text-[#FFD166]" /> Suspend
                              </DropdownMenuItem>
                            )}
                            {u.status !== "banned" && (
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(u.id, "banned")}
                                className="cursor-pointer focus:bg-[#FF5A5F]/30"
                              >
                                <Ban className="mr-2 h-4 w-4 text-[#FF5A5F]" /> Ban User
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#1A1A1A]/60 font-bold bg-[#FFFDF7]">
                        No users found.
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
