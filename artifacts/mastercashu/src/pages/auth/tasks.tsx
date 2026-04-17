import { motion } from "framer-motion";
import { ListTodo, CheckCircle2 } from "lucide-react";
import {
  PopPanel,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

export default function Tasks() {
  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-6xl mx-auto"
    >
      <motion.div variants={popItemVariants}>
        <PopBadge color="yellow" rotate={-3}>
          <ListTodo className="h-3 w-3" /> Bonus Rewards
        </PopBadge>
        <PopHeading accent="TASKS" className="text-4xl md:text-5xl mt-3">
          DAILY
        </PopHeading>
        <p className="text-[#1A1A1A]/70 mt-2 font-semibold">
          Complete platform tasks to earn bonus rewards.
        </p>
      </motion.div>

      <motion.div variants={popItemVariants}>
        <PopPanel color="cream" shadow={10} rounded="3xl" className="p-12 text-center">
          <motion.div
            animate={{ rotate: [3, -3, 3] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-24 h-24 mx-auto rounded-2xl bg-[#FFD166] border-4 border-black flex items-center justify-center mb-6 shadow-[6px_6px_0_0_rgba(0,0,0,1)]"
          >
            <CheckCircle2 className="h-12 w-12 text-[#1A1A1A]" />
          </motion.div>
          <h2 className="text-3xl font-black uppercase tracking-tight mb-3">
            Custom Tasks Coming Soon
          </h2>
          <p className="text-[#1A1A1A]/70 max-w-md mx-auto mb-8 font-semibold">
            Soon you'll complete custom tasks like following us on social media, joining our
            Discord, and creating content for extra coins.
          </p>
          <PopBadge color="coral" rotate={2}>
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            Under Construction
          </PopBadge>
        </PopPanel>
      </motion.div>
    </motion.div>
  );
}
