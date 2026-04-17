import { useState } from "react";
import { motion } from "framer-motion";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Gift, Plus, Copy, CheckCircle2, X } from "lucide-react";
import { useListPromoCodes, useCreatePromoCode } from "@workspace/api-client-react";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const createPromoSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 characters").toUpperCase(),
  rewardCoins: z.coerce.number().min(1, "Reward must be at least 1 coin"),
  maxUses: z.coerce.number().min(1, "Must allow at least 1 use"),
  expiresAt: z.string().optional(),
});

type PromoValues = z.infer<typeof createPromoSchema>;

export default function AdminPromoCodes() {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading } = useListPromoCodes({
    query: { enabled: true, queryKey: ["admin-promo-codes"] } as any,
  });
  const createPromo = useCreatePromoCode();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const promoCodes = data || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PromoValues>({
    resolver: zodResolver(createPromoSchema),
    defaultValues: { code: "", rewardCoins: 100, maxUses: 100, expiresAt: "" },
  });

  const onSubmit = (values: PromoValues) => {
    createPromo.mutate(
      { data: { ...values, expiresAt: values.expiresAt || undefined } },
      {
        onSuccess: () => {
          toast({ title: "Promo code created successfully" });
          setIsOpen(false);
          reset();
          queryClient.invalidateQueries({ queryKey: ["admin-promo-codes"] });
        },
        onError: (error: any) => {
          toast({
            variant: "destructive",
            title: "Failed to create promo code",
            description: error.error?.message || "An error occurred",
          });
        },
      },
    );
  };

  const handleCopy = (code: string, id: number) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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
          <PopHeading className="text-3xl md:text-4xl flex items-center gap-3" accent="Codes">
            <Gift className="h-9 w-9 text-[#FF5A5F]" /> Promo
          </PopHeading>
          <p className="text-[#1A1A1A]/70 font-semibold mt-2">
            Create and manage promotional codes for users.
          </p>
        </div>
        <PopButton color="coral" size="md" rounded="full" onClick={() => setIsOpen(true)}>
          <Plus className="h-4 w-4" /> Create Code
        </PopButton>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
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
                    <th className="px-4 py-4 font-black tracking-wide">Code</th>
                    <th className="px-4 py-4 font-black tracking-wide">Reward</th>
                    <th className="px-4 py-4 font-black tracking-wide">Uses</th>
                    <th className="px-4 py-4 font-black tracking-wide">Status</th>
                    <th className="px-4 py-4 font-black tracking-wide">Created</th>
                    <th className="px-4 py-4 font-black tracking-wide text-right">Copy</th>
                  </tr>
                </thead>
                <tbody>
                  {promoCodes.map((p, idx) => (
                    <tr
                      key={p.id}
                      className={`border-t-2 border-black hover:bg-[#FF5A5F]/15 transition-colors ${
                        idx % 2 === 0 ? "bg-[#FFFDF7]" : "bg-white"
                      }`}
                    >
                      <td className="px-4 py-4 font-mono font-black text-[#FF5A5F] tracking-wider">
                        {p.code}
                      </td>
                      <td className="px-4 py-4 font-mono font-black">
                        <span className="bg-[#FFD166] border-2 border-black px-2 py-0.5 rounded-md">
                          {p.rewardCoins.toLocaleString()} C
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-3 bg-white border-2 border-black rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#00D1B2]"
                              style={{ width: `${Math.min(100, (p.usedCount / p.maxUses) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-[#1A1A1A]/70">
                            {p.usedCount}/{p.maxUses}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <PopBadge color={p.active ? "mint" : "coral"}>
                          {p.active ? "Active" : "Inactive"}
                        </PopBadge>
                      </td>
                      <td className="px-4 py-4 text-[#1A1A1A]/70 font-semibold text-xs">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          onClick={() => handleCopy(p.code, p.id)}
                          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                        >
                          {copiedId === p.id ? (
                            <CheckCircle2 className="h-4 w-4 text-[#00D1B2]" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {promoCodes.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-[#1A1A1A]/60 font-bold bg-[#FFFDF7]">
                        No promo codes created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </PopPanel>
      </motion.div>

      <DialogPrimitive.Root open={isOpen} onOpenChange={setIsOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0" />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 p-4 focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95"
          >
            <PopPanel color="cream" shadow={10} rounded="3xl" className="p-7">
              <div className="flex items-center justify-between mb-5">
                <DialogPrimitive.Title className="text-2xl font-black uppercase tracking-tight">
                  Create Promo Code
                </DialogPrimitive.Title>
                <DialogPrimitive.Close
                  aria-label="Close"
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg border-[3px] border-black bg-white shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-transform"
                >
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wide mb-2">Code</label>
                  <PopInput placeholder="e.g. WELCOME100" className="uppercase" {...register("code")} />
                  {errors.code && (
                    <p className="mt-1 text-xs font-bold text-[#FF5A5F]">{errors.code.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-wide mb-2">
                    Reward (Coins)
                  </label>
                  <PopInput type="number" {...register("rewardCoins")} />
                  {errors.rewardCoins && (
                    <p className="mt-1 text-xs font-bold text-[#FF5A5F]">{errors.rewardCoins.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-wide mb-2">Max Uses</label>
                  <PopInput type="number" {...register("maxUses")} />
                  {errors.maxUses && (
                    <p className="mt-1 text-xs font-bold text-[#FF5A5F]">{errors.maxUses.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-wide mb-2">
                    Expires At (Optional)
                  </label>
                  <PopInput type="datetime-local" {...register("expiresAt")} />
                </div>

                <PopButton
                  type="submit"
                  color="coral"
                  size="md"
                  fullWidth
                  rounded="2xl"
                  disabled={createPromo.isPending}
                >
                  {createPromo.isPending ? "Creating..." : "Create Promo Code"}
                </PopButton>
              </form>
            </PopPanel>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </motion.div>
  );
}
