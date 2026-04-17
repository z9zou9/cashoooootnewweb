import { useState } from "react";
import { motion } from "framer-motion";
import { Wallet, ArrowUpRight, History, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  useGetWallet, 
  useListWithdrawals, 
  useCreateWithdrawal 
} from "@workspace/api-client-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";

const MIN_WITHDRAWAL_COINS = 5000; // $5.00
const COINS_PER_USD = 1000;

const withdrawSchema = z.object({
  amount: z.coerce.number().min(MIN_WITHDRAWAL_COINS, `Minimum withdrawal is ${MIN_WITHDRAWAL_COINS} coins ($${MIN_WITHDRAWAL_COINS/COINS_PER_USD})`),
  payoutMethod: z.string().min(1, "Please select a payout method"),
  payoutAccount: z.string().min(3, "Please provide your payout account details"),
  userNote: z.string().optional(),
});

export default function Withdraw() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: wallet, isLoading: walletLoading } = useGetWallet({ query: { enabled: true } });
  const { data: historyData, isLoading: historyLoading } = useListWithdrawals({ page: 1, status: "" }, { query: { enabled: true } });
  const createWithdrawal = useCreateWithdrawal();

  const form = useForm<z.infer<typeof withdrawSchema>>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: {
      amount: MIN_WITHDRAWAL_COINS,
      payoutMethod: "",
      payoutAccount: "",
      userNote: "",
    },
  });

  const watchAmount = form.watch("amount");

  const onSubmit = (values: z.infer<typeof withdrawSchema>) => {
    if (wallet && values.amount > wallet.coinBalance) {
      form.setError("amount", { message: "Insufficient funds" });
      return;
    }

    createWithdrawal.mutate({ data: values }, {
      onSuccess: () => {
        toast({
          title: "Withdrawal Requested",
          description: "Your withdrawal is now pending review.",
        });
        form.reset();
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
        queryClient.invalidateQueries({ queryKey: ["/api/withdrawals"] });
      },
      onError: (error: any) => {
        toast({
          variant: "destructive",
          title: "Withdrawal Failed",
          description: error.error?.message || "Something went wrong.",
        });
      }
    });
  };

  const history = historyData?.withdrawals || [];

  return (
    <div className="space-y-8 pb-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
          <Wallet className="h-8 w-8 text-primary" /> Withdraw Funds
        </h1>
        <p className="text-muted-foreground mt-1">Convert your coins to real cash or crypto.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form & Balance */}
        <div className="lg:col-span-1 space-y-6">
          <GlassCard className="p-6 bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Available Balance</h3>
            {walletLoading ? (
              <Skeleton className="h-10 w-32 bg-white/10" />
            ) : (
              <div>
                <div className="text-4xl font-bold text-white flex items-center gap-2">
                  {wallet?.coinBalance?.toLocaleString() || 0}
                </div>
                <div className="text-emerald-400 font-medium mt-1">
                  ~ ${(wallet?.coinBalance ? wallet.coinBalance / COINS_PER_USD : 0).toFixed(2)} USD
                </div>
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <ArrowUpRight className="h-5 w-5 text-primary" /> New Request
            </h3>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="payoutMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payout Method</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50 border-white/10">
                            <SelectValue placeholder="Select method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-white/10">
                          <SelectItem value="paypal">PayPal</SelectItem>
                          <SelectItem value="crypto_ltc">Litecoin (LTC)</SelectItem>
                          <SelectItem value="crypto_btc">Bitcoin (BTC)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="payoutAccount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Details</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="PayPal email or Crypto address" 
                          className="bg-background/50 border-white/10"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount (Coins)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          className="bg-background/50 border-white/10 font-mono"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription className="flex justify-between">
                        <span>Min: {MIN_WITHDRAWAL_COINS}</span>
                        <span className="text-emerald-400 font-medium">~ ${(watchAmount ? watchAmount / COINS_PER_USD : 0).toFixed(2)} USD</span>
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90 text-white mt-4"
                  disabled={createWithdrawal.isPending || (wallet && wallet.coinBalance < MIN_WITHDRAWAL_COINS)}
                >
                  {createWithdrawal.isPending ? "Processing..." : "Request Withdrawal"}
                </Button>
                
                {wallet && wallet.coinBalance < MIN_WITHDRAWAL_COINS && (
                  <div className="flex items-center gap-2 text-xs text-amber-500 mt-2 bg-amber-500/10 p-2 rounded">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    You need {MIN_WITHDRAWAL_COINS - wallet.coinBalance} more coins to withdraw.
                  </div>
                )}
              </form>
            </Form>
          </GlassCard>
        </div>

        {/* Right Column: History */}
        <div className="lg:col-span-2">
          <GlassCard className="p-6 h-full min-h-[500px]">
            <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <History className="h-5 w-5 text-muted-foreground" /> Withdrawal History
            </h3>

            {historyLoading ? (
              <div className="space-y-4">
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5 rounded-lg" />)}
              </div>
            ) : history.length > 0 ? (
              <div className="space-y-3">
                {history.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                    <div>
                      <div className="font-medium text-white uppercase">{item.payoutMethod.replace('_', ' ')}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-[200px] md:max-w-xs">{item.payoutAccount}</div>
                      <div className="text-xs text-muted-foreground mt-1">{new Date(item.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-white mb-1">{item.coinAmount.toLocaleString()}</div>
                      <Badge variant="outline" className={`
                        ${item.status === 'approved' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10' : 
                          item.status === 'rejected' ? 'border-rose-500 text-rose-400 bg-rose-500/10' : 
                          item.status === 'processing' ? 'border-blue-500 text-blue-400 bg-blue-500/10' : 
                          'border-amber-500 text-amber-400 bg-amber-500/10'}
                      `}>
                        {item.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <History className="h-12 w-12 opacity-20 mb-4" />
                <p>No withdrawal history yet.</p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
