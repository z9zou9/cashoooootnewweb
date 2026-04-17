import { useState } from "react";
import { Gift, Plus, Copy, CheckCircle2 } from "lucide-react";
import { useListPromoCodes, useCreatePromoCode } from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const createPromoSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 characters").toUpperCase(),
  rewardCoins: z.coerce.number().min(1, "Reward must be at least 1 coin"),
  maxUses: z.coerce.number().min(1, "Must allow at least 1 use"),
  expiresAt: z.string().optional(),
});

export default function AdminPromoCodes() {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading } = useListPromoCodes({ query: { enabled: true } });
  const createPromo = useCreatePromoCode();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const promoCodes = data || [];

  const form = useForm<z.infer<typeof createPromoSchema>>({
    resolver: zodResolver(createPromoSchema),
    defaultValues: {
      code: "",
      rewardCoins: 100,
      maxUses: 100,
      expiresAt: "",
    },
  });

  const onSubmit = (values: z.infer<typeof createPromoSchema>) => {
    createPromo.mutate({ data: { ...values, expiresAt: values.expiresAt || undefined } }, {
      onSuccess: () => {
        toast({ title: "Promo code created successfully" });
        setIsOpen(false);
        form.reset();
        queryClient.invalidateQueries({ queryKey: ["/api/admin/promo-codes"] });
      },
      onError: (error: any) => {
        toast({
          variant: "destructive",
          title: "Failed to create promo code",
          description: error.error?.message || "An error occurred",
        });
      }
    });
  };

  const handleCopy = (code: string, id: number) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <Gift className="h-8 w-8 text-primary" /> Promo Codes
          </h1>
          <p className="text-muted-foreground mt-1">Create and manage promotional codes for users.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white">
              <Plus className="mr-2 h-4 w-4" /> Create Code
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-background/95 backdrop-blur-xl border-white/10 sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create Promo Code</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Code</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. WELCOME100" className="bg-background/50 border-white/10 uppercase" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="rewardCoins"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reward (Coins)</FormLabel>
                      <FormControl>
                        <Input type="number" className="bg-background/50 border-white/10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="maxUses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Uses</FormLabel>
                      <FormControl>
                        <Input type="number" className="bg-background/50 border-white/10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expiresAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expires At (Optional)</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" className="bg-background/50 border-white/10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white mt-4" disabled={createPromo.isPending}>
                  {createPromo.isPending ? "Creating..." : "Create Promo Code"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <GlassCard className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5 rounded-lg" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-white/5 border-b border-white/5">
                <tr>
                  <th className="px-4 py-4 font-medium">Code</th>
                  <th className="px-4 py-4 font-medium">Reward</th>
                  <th className="px-4 py-4 font-medium">Uses</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-4 py-4 font-medium">Created</th>
                  <th className="px-4 py-4 font-medium text-right">Copy</th>
                </tr>
              </thead>
              <tbody>
                {promoCodes.map((p) => (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="px-4 py-4 font-mono font-bold text-primary tracking-wider">
                      {p.code}
                    </td>
                    <td className="px-4 py-4 font-mono font-bold text-amber-400">
                      {p.rewardCoins.toLocaleString()} C
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary" 
                            style={{ width: `${Math.min(100, (p.usedCount / p.maxUses) * 100)}%` }} 
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{p.usedCount}/{p.maxUses}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant="outline" className={p.active ? 'border-emerald-500/30 text-emerald-400' : 'border-rose-500/30 text-rose-400'}>
                        {p.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground text-xs">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleCopy(p.code, p.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-white"
                      >
                        {copiedId === p.id ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </td>
                  </tr>
                ))}
                {promoCodes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No promo codes created yet.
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
