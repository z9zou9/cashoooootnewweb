import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Copy, CheckCircle2, TrendingUp, Sparkles, Coins } from "lucide-react";
import { useGetReferrals } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import {
  PopPanel,
  PopButton,
  PopInput,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

export default function Referrals() {
  const { toast } = useToast();
  const { data, isLoading } = useGetReferrals({
    query: { enabled: true, queryKey: ["referrals"] } as any,
  });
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
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants} className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <PopHeading className="text-4xl md:text-5xl" accent="SQUAD">
            Invite Your
          </PopHeading>
          <p className="mt-2 text-[#1A1A1A]/70 font-semibold">
            Invite friends and earn a lifetime commission on their earnings.
          </p>
        </div>
        <PopBadge color="cobalt" rotate={3}>
          <Sparkles className="h-3 w-3" /> Lifetime Commissions
        </PopBadge>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-48 rounded-2xl bg-white border-4 border-black animate-pulse lg:col-span-2" />
          <div className="h-48 rounded-2xl bg-white border-4 border-black animate-pulse" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div variants={popItemVariants} className="lg:col-span-2">
            <PopPanel color="cobalt" shadow={8} rounded="2xl" className="p-6">
              <h3 className="font-black text-xl uppercase tracking-tight mb-2">
                Your Referral Link
              </h3>
              <p className="text-sm font-semibold mb-6 opacity-90">
                Share this link with your friends. You'll earn {data?.commissionRate || 5}% of all
                their future offerwall earnings!
              </p>

              <div className="flex gap-2 flex-col sm:flex-row">
                <PopInput
                  value={data?.referralLink || ""}
                  readOnly
                  popColor="white"
                  className="font-mono text-sm"
                />
                <PopButton
                  onClick={handleCopy}
                  color={copied ? "mint" : "yellow"}
                  rounded="2xl"
                  shadow={4}
                  className="shrink-0"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" /> Copy
                    </>
                  )}
                </PopButton>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white text-[#1A1A1A] border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                  <div className="text-xs font-black uppercase tracking-wider text-[#1A1A1A]/70 mb-1">
                    Total Referrals
                  </div>
                  <div className="text-3xl font-black flex items-center gap-2">
                    <Users className="h-6 w-6 text-[#118AB2]" />
                    {data?.totalReferrals || 0}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FFD166] text-[#1A1A1A] border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                  <div className="text-xs font-black uppercase tracking-wider opacity-80 mb-1">
                    Total Earned
                  </div>
                  <div className="text-3xl font-black flex items-center gap-2">
                    <Coins className="h-6 w-6" />
                    {data?.totalEarnings?.toLocaleString() || 0}
                  </div>
                </div>
              </div>
            </PopPanel>
          </motion.div>

          <motion.div variants={popItemVariants}>
            <PopPanel color="white" shadow={8} rounded="2xl" className="p-6 h-full">
              <h3 className="font-black text-xl uppercase tracking-tight mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#118AB2]" /> How it works
              </h3>
              <ul className="space-y-4">
                {[
                  "Share your unique referral link with friends, family, or followers.",
                  "They sign up and start completing offers on MasterCashu.",
                  `You instantly receive ${data?.commissionRate || 5}% of their offerwall earnings forever. (This doesn't reduce their earnings!)`,
                ].map((text, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-9 h-9 shrink-0 rounded-full bg-[#FF5A5F] text-white border-[3px] border-black flex items-center justify-center font-black shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
                      {i + 1}
                    </div>
                    <p className="text-sm font-semibold text-[#1A1A1A]/80 leading-snug pt-1">
                      {text}
                    </p>
                  </li>
                ))}
              </ul>
            </PopPanel>
          </motion.div>

          <motion.div variants={popItemVariants} className="lg:col-span-3 mt-2">
            <h3 className="font-black text-xl uppercase tracking-tight mb-4">Your Friends</h3>
            <PopPanel color="white" shadow={8} rounded="2xl" className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase bg-[#FFD166] border-b-4 border-black">
                    <tr>
                      <th className="px-6 py-4 font-black">User</th>
                      <th className="px-6 py-4 font-black">Joined</th>
                      <th className="px-6 py-4 font-black text-right">Earnings Generated</th>
                      <th className="px-6 py-4 font-black text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.referrals && data.referrals.length > 0 ? (
                      data.referrals.map((ref) => (
                        <tr
                          key={ref.id}
                          className="border-b-2 border-black/10 hover:bg-[#FFFDF7] transition-colors"
                        >
                          <td className="px-6 py-4 font-black">{ref.username}</td>
                          <td className="px-6 py-4 font-semibold text-[#1A1A1A]/70">
                            {new Date(ref.joinedAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right font-black text-[#00D1B2]">
                            +{ref.earnings}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <PopBadge color={ref.status === "active" ? "mint" : "yellow"}>
                              {ref.status}
                            </PopBadge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <div className="w-16 h-16 rounded-full bg-[#FFFDF7] border-4 border-black flex items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                              <Users className="h-8 w-8 text-[#1A1A1A]/40" />
                            </div>
                            <p className="font-bold text-[#1A1A1A]/70">
                              You haven't referred anyone yet. Share your link to get started!
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </PopPanel>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
