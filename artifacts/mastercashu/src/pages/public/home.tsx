import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Coins, Shield, Zap, Target, Trophy, Users, Star } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="container relative z-10">
          <motion.div 
            className="text-center max-w-4xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium mb-6">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
              The Next Generation Reward Platform
            </motion.div>
            
            <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold tracking-tight mb-8">
              Turn Your Time Into <br className="hidden md:block" />
              <span className="text-gradient">Real Digital Wealth</span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Join the elite earners club. Complete premium offers, high-paying surveys, and exclusive tasks to earn crypto, gift cards, and instant cash withdrawals.
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_30px_-5px] shadow-primary/50 rounded-xl">
                  Start Earning Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/leaderboard">
                <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-lg border-white/10 hover:bg-white/5 rounded-xl">
                  View Leaderboard
                </Button>
              </Link>
            </motion.div>

            {/* Stats preview */}
            <motion.div variants={itemVariants} className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
              {[
                { label: "Active Users", value: "250K+" },
                { label: "Paid Out", value: "$4.2M" },
                { label: "Avg. Withdrawal", value: "< 5 mins" },
                { label: "Trust Score", value: "4.9/5" },
              ].map((stat, i) => (
                <div key={i} className="flex flex-col items-center justify-center p-4">
                  <div className="text-3xl md:text-4xl font-bold text-white mb-2">{stat.value}</div>
                  <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="how-it-works" className="py-24 bg-black/40 border-y border-white/5 relative">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose MasterCashu?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">We've built the most transparent, high-paying reward ecosystem on the internet.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Instant Withdrawals",
                desc: "No more waiting days for your money. Withdraw via Crypto, PayPal, or Bank Transfer instantly once you hit the minimum.",
                color: "text-yellow-500",
                bg: "bg-yellow-500/10"
              },
              {
                icon: Target,
                title: "Premium Offers",
                desc: "We partner with top-tier advertisers to bring you the highest paying surveys, games, and app testing tasks available.",
                color: "text-primary",
                bg: "bg-primary/10"
              },
              {
                icon: Shield,
                title: "Secure & Transparent",
                desc: "Every coin earned and withdrawn is tracked. Our anti-fraud system ensures a fair ecosystem for legitimate earners.",
                color: "text-accent",
                bg: "bg-accent/10"
              }
            ].map((feature, i) => (
              <GlassCard key={i} className="p-8 hover:-translate-y-1 transition-transform duration-300">
                <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-6`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-secondary/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="container relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to maximize your earnings?</h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Join thousands of users who are already earning daily with MasterCashu.
          </p>
          <Link href="/register">
            <Button size="lg" className="h-16 px-10 text-xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white shadow-[0_0_40px_-10px] shadow-primary rounded-2xl">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
