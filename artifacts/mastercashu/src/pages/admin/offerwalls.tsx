import { useState } from "react";
import { motion } from "framer-motion";
import { Target, Plus, Search, Edit2, Trash2 } from "lucide-react";
import { useListOfferwallsAdmin, useDeleteOfferwall } from "@workspace/api-client-react";
import {
  PopPanel,
  PopInput,
  PopBadge,
  PopButton,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminOfferwalls() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListOfferwallsAdmin({
    query: { enabled: true, queryKey: ["admin-offerwalls"] } as any,
  });
  const deleteOfferwall = useDeleteOfferwall();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const offerwalls = data || [];
  const filtered = offerwalls.filter((w: any) => w.name.toLowerCase().includes(search.toLowerCase()));

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this offerwall?")) {
      deleteOfferwall.mutate(
        { id },
        {
          onSuccess: () => {
            toast({ title: "Offerwall deleted" });
            queryClient.invalidateQueries({ queryKey: ["admin-offerwalls"] });
          },
        },
      );
    }
  };

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div
        variants={popItemVariants}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Walls">
            <Target className="h-9 w-9 text-[#FF5A5F]" /> Offer
          </PopHeading>
          <p className="text-[#1A1A1A]/70 font-semibold mt-2">Manage earning partners and integrations.</p>
        </div>
        <PopButton color="coral" size="md" rounded="full">
          <Plus className="h-4 w-4" /> Add Offerwall
        </PopButton>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1A1A1A]/60 z-10" />
              <PopInput
                placeholder="Search offerwalls..."
                className="pl-12"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 w-full rounded-xl bg-[#FFFDF7] border-4 border-black animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto border-4 border-black rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-[#1A1A1A] text-white">
                  <tr>
                    <th className="px-4 py-4 font-black tracking-wide">Provider</th>
                    <th className="px-4 py-4 font-black tracking-wide">Integration</th>
                    <th className="px-4 py-4 font-black tracking-wide">Priority</th>
                    <th className="px-4 py-4 font-black tracking-wide">Status</th>
                    <th className="px-4 py-4 font-black tracking-wide text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((w, idx) => (
                    <tr
                      key={w.id}
                      className={`border-t-2 border-black hover:bg-[#FF5A5F]/15 transition-colors ${
                        idx % 2 === 0 ? "bg-[#FFFDF7]" : "bg-white"
                      }`}
                    >
                      <td className="px-4 py-4">
                        <div className="font-bold text-[#1A1A1A] flex items-center gap-2">
                          {w.logo ? (
                            <img
                              src={w.logo}
                              alt={w.name}
                              className="w-8 h-8 object-contain bg-white border-2 border-black rounded-md p-0.5"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-md bg-[#FFD166] border-2 border-black flex items-center justify-center text-xs font-black text-[#1A1A1A]">
                              {w.name.charAt(0)}
                            </div>
                          )}
                          {w.name}
                        </div>
                      </td>
                      <td className="px-4 py-4 uppercase text-xs font-black tracking-wider text-[#1A1A1A]/70">
                        {w.integrationType}
                      </td>
                      <td className="px-4 py-4 font-mono font-bold">{w.displayPriority}</td>
                      <td className="px-4 py-4">
                        <PopBadge color={w.status ? "mint" : "coral"}>
                          {w.status ? "Active" : "Inactive"}
                        </PopBadge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-[#118AB2] text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(w.id)}
                            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-[#FF5A5F] text-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-[#1A1A1A]/60 font-bold bg-[#FFFDF7]">
                        No offerwalls found.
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
