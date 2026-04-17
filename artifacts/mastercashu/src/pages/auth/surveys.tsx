import { motion } from "framer-motion";
import { Activity, Clock } from "lucide-react";
import {
  PopPanel,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

export default function Surveys() {
  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants}>
        <PopBadge color="mint" rotate={-3}>
          <Activity className="h-3 w-3" /> Share Opinions
        </PopBadge>
        <PopHeading accent="SURVEYS" className="text-4xl md:text-5xl mt-3">
          GET PAID TO
        </PopHeading>
        <p className="text-[#1A1A1A]/70 mt-2 font-semibold">
          Share your opinion and earn coins.
        </p>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="cream" shadow={10} rounded="3xl" className="p-12 text-center">
          <motion.div
            animate={{ rotate: [-3, 3, -3] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-24 h-24 mx-auto rounded-2xl bg-[#00D1B2] border-4 border-black flex items-center justify-center mb-6 shadow-[6px_6px_0_0_rgba(0,0,0,1)]"
          >
            <Clock className="h-12 w-12 text-white" />
          </motion.div>
          <h2 className="text-3xl font-black uppercase tracking-tight mb-3">
            Premium Surveys Coming Soon
          </h2>
          <p className="text-[#1A1A1A]/70 max-w-md mx-auto mb-8 font-semibold">
            We are partnering with top survey providers to bring you high-paying, reliable
            surveys tailored to your profile.
          </p>
          <PopBadge color="mint" rotate={2}>
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            Check back next week
          </PopBadge>
        </PopPanel>
      </motion.div>
    </motion.div>
  );
}
