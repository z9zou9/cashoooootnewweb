import { motion } from "framer-motion";
import { LifeBuoy, MessageSquare, BookOpen, ArrowRight, Sparkles } from "lucide-react";
import {
  PopPanel,
  PopButton,
  PopBadge,
  PopHeading,
  popContainerVariants,
  popItemVariants,
} from "@/components/playful/primitives";

export default function Support() {
  return (
    <motion.div
      variants={popContainerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-8 max-w-4xl mx-auto"
    >
      <motion.div variants={popItemVariants}>
        <PopBadge color="yellow" rotate={-3}>
          <Sparkles className="h-3 w-3" /> We've got your back
        </PopBadge>
        <PopHeading className="text-3xl md:text-4xl flex items-center gap-3 mt-3">
          <span className="inline-flex w-12 h-12 rounded-2xl bg-[#00D1B2] border-4 border-black items-center justify-center shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
            <LifeBuoy className="h-6 w-6 text-white" />
          </span>
          Help Center
        </PopHeading>
        <p className="text-[#1A1A1A]/70 font-semibold mt-2">
          Need assistance? We're here to help.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div variants={popItemVariants}>
          <PopPanel
            color="white"
            shadow={8}
            rounded="2xl"
            className="p-8 text-center h-full flex flex-col items-center"
            whileHover={{ y: -4, x: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#00D1B2] border-4 border-black flex items-center justify-center mb-6 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
              <MessageSquare className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight text-[#1A1A1A] mb-2">
              Contact Support
            </h3>
            <p className="text-[#1A1A1A]/70 font-semibold mb-6 flex-1">
              Having issues with a withdrawal or missing coins from an offer? Open a ticket with our
              support team.
            </p>
            <PopButton color="mint" rounded="2xl" shadow={6} fullWidth>
              Open Ticket <ArrowRight className="h-4 w-4" />
            </PopButton>
          </PopPanel>
        </motion.div>

        <motion.div variants={popItemVariants}>
          <PopPanel
            color="white"
            shadow={8}
            rounded="2xl"
            className="p-8 text-center h-full flex flex-col items-center"
            whileHover={{ y: -4, x: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <div className="w-16 h-16 rounded-2xl bg-[#118AB2] border-4 border-black flex items-center justify-center mb-6 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
              <BookOpen className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight text-[#1A1A1A] mb-2">
              Knowledge Base
            </h3>
            <p className="text-[#1A1A1A]/70 font-semibold mb-6 flex-1">
              Browse our comprehensive guides on how to maximize your earnings and avoid common
              issues.
            </p>
            <PopButton color="cobalt" rounded="2xl" shadow={6} fullWidth>
              Read Guides <ArrowRight className="h-4 w-4" />
            </PopButton>
          </PopPanel>
        </motion.div>
      </div>
    </motion.div>
  );
}
