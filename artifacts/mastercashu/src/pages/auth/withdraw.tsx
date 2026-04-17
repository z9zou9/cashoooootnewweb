import { motion } from "framer-motion";
import { Wallet, ArrowUpRight, History, AlertCircle, Coins, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useGetWallet,
  useListWithdrawals,
  useCreateWithdrawal,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  PopPanel,
  PopButton,
  PopInput,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

const MIN_WITHDRAWAL_COINS = 5000;
const COINS_PER_USD = 1000;

const withdrawSchema = z.object({
  amount: z.coerce
    .number()
    .min(
      MIN_WITHDRAWAL_COINS,
      `Minimum withdrawal is ${MIN_WITHDRAWAL_COINS} coins ($${MIN_WITHDRAWAL_COINS / COINS_PER_USD})`,
    ),
  payoutMethod: z.string().min(1, "Please select a payout method"),
  payoutAccount: z.string().min(3, "Please provide your payout account details"),
  userNote: z.string().optional(),
});

type WithdrawValues = z.infer<typeof withdrawSchema>;

const PAYOUT_METHODS = [
  { value: "paypal", label: "PayPal" },
  { value: "crypto_ltc", label: "Litecoin (LTC)" },
  { value: "crypto_btc", label: "Bitcoin (BTC)" },
];

const statusColor = (status: string) => {
  switch (status) {
    case "approved":
      return "mint" as const;
    case "rejected":
      return "coral" as const;
    case "processing":
      return "cobalt" as const;
    default:
      return "yellow" as const;
  }
};

export default function Withdraw() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: wallet, isLoading: walletLoading } = useGetWallet({
    query: { enabled: true, queryKey: ["/api/wallet"] } as any,
  });
  const { data: historyData, isLoading: historyLoading } = useListWithdrawals(
    { page: 1, status: "" },
    { query: { enabled: true, queryKey: ["/api/withdrawals"] } as any },
  );
  const createWithdrawal = useCreateWithdrawal();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm<WithdrawValues>({
    resolver: zodResolver(withdrawSchema),
    defaultValues: {
      amount: MIN_WITHDRAWAL_COINS,
      payoutMethod: "",
      payoutAccount: "",
      userNote: "",
    },
  });

  const watchAmount = watch("amount");
  const watchMethod = watch("payoutMethod");

  const onSubmit = (values: WithdrawValues) => {
    if (wallet && values.amount > wallet.coinBalance) {
      setError("amount", { message: "Insufficient funds" });
      return;
    }

    createWithdrawal.mutate(
      { data: values },
      {
        onSuccess: () => {
          toast({
            title: "Withdrawal Requested",
            description: "Your withdrawal is now pending review.",
          });
          reset();
          queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
          queryClient.invalidateQueries({ queryKey: ["/api/withdrawals"] });
        },
        onError: (error: any) => {
          toast({
            variant: "destructive",
            title: "Withdrawal Failed",
            description: error.error?.message || "Something went wrong.",
          });
        },
      },
    );
  };

  const history = historyData?.withdrawals || [];

  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <PopHeading className="text-4xl md:text-5xl" accent="FUNDS">
            Cash
          </PopHeading>
          <p className="mt-2 text-[#1A1A1A]/70 font-semibold">
            Convert your coins to real cash or crypto.
          </p>
        </div>
        <PopBadge color="mint" rotate={-3}>
          <Sparkles className="h-3 w-3" /> Instant payouts
        </PopBadge>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <motion.div variants={popItemVariants}>
            <PopPanel color="mint" shadow={8} rounded="2xl" className="p-6">
              <p className="text-sm font-black uppercase tracking-wider opacity-90 mb-2">
                Available Balance
              </p>
              {walletLoading ? (
                <div className="h-12 w-32 bg-white border-4 border-black rounded-xl animate-pulse" />
              ) : (
                <div>
                  <div className="text-5xl font-black flex items-center gap-2 leading-none">
                    <Coins className="h-10 w-10" />
                    {wallet?.coinBalance?.toLocaleString() || 0}
                  </div>
                  <div className="font-bold mt-3 inline-block bg-white text-[#1A1A1A] border-[3px] border-black rounded-full px-3 py-1 shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                    ~ ${(wallet?.coinBalance ? wallet.coinBalance / COINS_PER_USD : 0).toFixed(2)} USD
                  </div>
                </div>
              )}
            </PopPanel>
          </motion.div>

          <motion.div variants={popItemVariants}>
            <PopPanel color="white" shadow={8} rounded="2xl" className="p-6">
              <h3 className="font-black text-xl uppercase tracking-tight mb-6 flex items-center gap-2">
                <ArrowUpRight className="h-5 w-5 text-[#FF5A5F]" /> New Request
              </h3>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wide mb-2">
                    Payout Method
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {PAYOUT_METHODS.map((m) => (
                      <button
                        type="button"
                        key={m.value}
                        onClick={() => setValue("payoutMethod", m.value, { shouldValidate: true })}
                        className={`text-left px-4 py-3 border-4 border-black rounded-xl font-bold uppercase tracking-wide transition-all ${
                          watchMethod === m.value
                            ? "bg-[#FFD166] shadow-[4px_4px_0_0_rgba(0,0,0,1)] -translate-x-[2px] -translate-y-[2px]"
                            : "bg-white shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:-translate-x-[1px] hover:-translate-y-[1px]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <input type="hidden" {...register("payoutMethod")} />
                  {errors.payoutMethod && (
                    <p className="mt-2 text-sm font-bold text-[#FF5A5F]">
                      {errors.payoutMethod.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wide mb-2">
                    Account Details
                  </label>
                  <PopInput
                    placeholder="PayPal email or Crypto address"
                    {...register("payoutAccount")}
                  />
                  {errors.payoutAccount && (
                    <p className="mt-2 text-sm font-bold text-[#FF5A5F]">
                      {errors.payoutAccount.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wide mb-2">
                    Amount (Coins)
                  </label>
                  <PopInput type="number" {...register("amount")} />
                  <div className="flex justify-between text-xs font-bold mt-2">
                    <span className="text-[#1A1A1A]/70">Min: {MIN_WITHDRAWAL_COINS}</span>
                    <span className="text-[#00D1B2]">
                      ~ ${(watchAmount ? watchAmount / COINS_PER_USD : 0).toFixed(2)} USD
                    </span>
                  </div>
                  {errors.amount && (
                    <p className="mt-2 text-sm font-bold text-[#FF5A5F]">{errors.amount.message}</p>
                  )}
                </div>

                <PopButton
                  type="submit"
                  color="coral"
                  size="lg"
                  rounded="2xl"
                  fullWidth
                  shadow={6}
                  disabled={
                    createWithdrawal.isPending ||
                    Boolean(wallet && wallet.coinBalance < MIN_WITHDRAWAL_COINS)
                  }
                >
                  {createWithdrawal.isPending ? "Processing..." : "Request Withdrawal"}
                  <ArrowUpRight className="h-5 w-5" />
                </PopButton>

                {wallet && wallet.coinBalance < MIN_WITHDRAWAL_COINS && (
                  <div className="flex items-center gap-2 text-xs font-bold bg-[#FFD166] border-[3px] border-black rounded-xl p-3 shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    You need {MIN_WITHDRAWAL_COINS - wallet.coinBalance} more coins to withdraw.
                  </div>
                )}
              </form>
            </PopPanel>
          </motion.div>
        </div>

        <motion.div variants={popItemVariants} className="lg:col-span-2">
          <PopPanel color="cream" shadow={8} rounded="2xl" className="p-6 h-full min-h-[500px]">
            <h3 className="font-black text-xl uppercase tracking-tight mb-6 flex items-center gap-2">
              <History className="h-5 w-5 text-[#118AB2]" /> Withdrawal History
            </h3>

            {historyLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-20 w-full bg-white border-4 border-black rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : history.length > 0 ? (
              <div className="space-y-3">
                {history.map((item) => (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -2, x: -2 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="flex items-center justify-between p-4 rounded-xl bg-white border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:shadow-[6px_6px_0_0_rgba(0,0,0,1)] transition-shadow"
                  >
                    <div>
                      <div className="font-black uppercase tracking-tight">
                        {item.payoutMethod.replace("_", " ")}
                      </div>
                      <div className="text-sm font-semibold text-[#1A1A1A]/70 truncate max-w-[200px] md:max-w-xs">
                        {item.payoutAccount}
                      </div>
                      <div className="text-xs font-bold text-[#1A1A1A]/60 mt-1">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <div className="font-black text-lg flex items-center gap-1">
                        <Coins className="h-4 w-4" />
                        {item.coinAmount.toLocaleString()}
                      </div>
                      <PopBadge color={statusColor(item.status)}>{item.status}</PopBadge>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64">
                <div className="w-20 h-20 rounded-full bg-white border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)] mb-4">
                  <Wallet className="h-10 w-10 text-[#1A1A1A]/40" />
                </div>
                <p className="font-bold text-[#1A1A1A]/70">No withdrawal history yet.</p>
              </div>
            )}
          </PopPanel>
        </motion.div>
      </div>
    </motion.div>
  );
}
