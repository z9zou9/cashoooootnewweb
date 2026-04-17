import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence, useSpring, useMotionValue, useMotionTemplate } from "framer-motion";
import { ChevronRight, Gift, Trophy, Wallet, Users, ArrowRight, Activity, Sparkles, CheckCircle2, ShieldCheck, Zap, Star, ArrowUpRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// --- Utility Components ---

const MouseGlow = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      className={cn("group relative", className)}
      onMouseMove={handleMouseMove}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              650px circle at ${mouseX}px ${mouseY}px,
              rgba(255,255,255,0.15),
              transparent 80%
            )
          `,
        }}
      />
      {children}
    </div>
  );
};

const GlassCard = ({ children, className, delay = 0, index = 0 }: { children: React.ReactNode; className?: string; delay?: number; index?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.8, delay: delay || index * 0.1, type: "spring", bounce: 0.4 }}
    className={cn(
      "relative overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-8 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)]",
      className
    )}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/0 pointer-events-none" />
    <div className="relative z-10">{children}</div>
  </motion.div>
);

// --- Sections ---

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, type: "spring" }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        scrolled ? "py-4" : "py-6"
      )}
    >
      <div className="container mx-auto px-6 max-w-6xl">
        <div className={cn(
          "flex items-center justify-between rounded-full border border-white/20 px-6 py-3 backdrop-blur-md transition-all duration-500",
          scrolled ? "bg-white/40 shadow-lg shadow-blue-900/5" : "bg-white/10"
        )}>
          <div className="flex items-center gap-2 cursor-pointer group">
            <motion.div 
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.5 }}
              className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-300 to-purple-400 flex items-center justify-center shadow-inner"
            >
              <Sparkles className="w-4 h-4 text-white" />
            </motion.div>
            <span className="font-semibold text-lg tracking-tight text-slate-800">MasterCashu</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#earn" className="hover:text-blue-600 transition-colors">Earn</a>
            <a href="#cashout" className="hover:text-blue-600 transition-colors">Cashout</a>
            <a href="#leaderboard" className="hover:text-blue-600 transition-colors">Leaderboard</a>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" className="hidden sm:inline-flex rounded-full text-slate-600 hover:bg-white/50 transition-colors">
              Log in
            </Button>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button className="rounded-full bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all border border-slate-700/50">
                Join Now
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

const HeroSection = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -150]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-32 overflow-hidden bg-[#f8fafc]">
      {/* Abstract Background Auroras */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          style={{ y: y1 }}
          className="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] rounded-full bg-gradient-to-br from-blue-200/40 via-indigo-200/30 to-purple-200/40 blur-3xl mix-blend-multiply"
        />
        <motion.div 
          style={{ y: y2 }}
          className="absolute bottom-[-10%] left-[-10%] w-[900px] h-[900px] rounded-full bg-gradient-to-tr from-mint-200/30 via-teal-100/30 to-emerald-200/30 blur-3xl mix-blend-multiply"
        />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-16 items-center">
        <motion.div style={{ opacity }} className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/40 border border-white/60 shadow-sm backdrop-blur-md mb-8"
          >
            <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-sm font-medium text-slate-700">Visionary Rewards Platform</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter text-slate-900 mb-6 leading-[1.05]"
          >
            Earn with <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-500">
              clarity.
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-slate-600 mb-10 font-light leading-relaxed"
          >
            The premium platform for turning your time into real value. Offerwalls, surveys, and tasks, refined to perfection.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-4"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" className="h-14 px-8 rounded-full text-lg bg-slate-900 text-white hover:bg-slate-800 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
                Start Earning Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-full text-lg border-slate-200 bg-white/50 backdrop-blur-sm hover:bg-white/80">
                <Play className="mr-2 w-4 h-4" />
                Watch Demo
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Floating 3D Coin Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotateY: 15 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1.5, delay: 0.2, type: "spring", bounce: 0.4 }}
          className="relative w-full aspect-square max-w-lg mx-auto"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-100/20 to-purple-100/20 rounded-full blur-3xl" />
          <motion.div 
            animate={{ y: [-20, 20, -20], rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
            className="relative z-10 w-full h-full flex items-center justify-center"
          >
            <img src="/__mockup/images/glass-coin.png" alt="3D Glass Coin" className="w-[120%] h-auto drop-shadow-2xl object-contain mix-blend-normal" />
          </motion.div>

          {/* Floating badges */}
          <motion.div 
             animate={{ y: [-10, 10, -10] }}
             transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
             className="absolute top-10 right-0 bg-white/60 backdrop-blur-xl border border-white/40 p-4 rounded-2xl shadow-xl"
          >
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                 <CheckCircle2 className="w-5 h-5 text-green-600" />
               </div>
               <div>
                 <p className="text-xs text-slate-500 font-medium">Just cashed out</p>
                 <p className="text-sm font-bold text-slate-800">$50.00 PayPal</p>
               </div>
             </div>
          </motion.div>

          <motion.div 
             animate={{ y: [10, -10, 10] }}
             transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 2 }}
             className="absolute bottom-20 left-0 bg-white/60 backdrop-blur-xl border border-white/40 p-4 rounded-2xl shadow-xl"
          >
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                 <Trophy className="w-5 h-5 text-purple-600" />
               </div>
               <div>
                 <p className="text-xs text-slate-500 font-medium">Daily Streak</p>
                 <p className="text-sm font-bold text-slate-800">7 Days 🔥</p>
               </div>
             </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

const MarqueeSection = () => {
  return (
    <div className="py-12 border-y border-white/20 bg-white/20 backdrop-blur-md overflow-hidden flex relative z-10">
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
        className="flex whitespace-nowrap items-center gap-16 px-8"
      >
        {[...Array(2)].map((_, i) => (
          <React.Fragment key={i}>
            <span className="text-slate-400 font-semibold text-xl tracking-wider flex items-center gap-2"><Sparkles className="w-5 h-5"/> TRUSTED PARTNERS</span>
            <span className="text-slate-400 font-semibold text-xl tracking-wider flex items-center gap-2"><Activity className="w-5 h-5"/> 2M+ USERS</span>
            <span className="text-slate-400 font-semibold text-xl tracking-wider flex items-center gap-2"><Wallet className="w-5 h-5"/> INSTANT CASHOUTS</span>
            <span className="text-slate-400 font-semibold text-xl tracking-wider flex items-center gap-2"><Trophy className="w-5 h-5"/> $5M+ REWARDED</span>
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  )
}

const FeaturesSection = () => {
  const features = [
    {
      icon: <Activity className="w-6 h-6 text-blue-500" />,
      title: "Premium Offerwalls",
      description: "Curated high-paying tasks from trusted partners. No spam, just pure value."
    },
    {
      icon: <Wallet className="w-6 h-6 text-teal-500" />,
      title: "Instant Withdrawals",
      description: "Cash out via PayPal, Crypto, or Gift Cards instantly once you hit the minimum."
    },
    {
      icon: <Users className="w-6 h-6 text-purple-500" />,
      title: "Tiered Referrals",
      description: "Earn up to 15% of your friends' earnings for life. Built for true passive income."
    },
    {
      icon: <Trophy className="w-6 h-6 text-amber-500" />,
      title: "Daily Streaks",
      description: "Log in and complete tasks daily to multiply your earnings exponentially."
    }
  ];

  return (
    <section id="earn" className="py-32 relative bg-slate-50/50 overflow-hidden">
       {/* Background decoration */}
       <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-blue-100/50 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 max-w-6xl relative z-10">
        <div className="text-center mb-24">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6"
          >
            Designed for maximum yield.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto"
          >
            We've stripped away the noise of traditional reward sites to bring you a clean, focused earning machine.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, idx) => (
            <MouseGlow key={idx}>
              <GlassCard index={idx} className="h-full hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-shadow duration-500">
                <div className="w-14 h-14 rounded-2xl bg-white/60 shadow-sm border border-white/50 flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-semibold text-slate-800 mb-4">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed text-lg">{feature.description}</p>
              </GlassCard>
            </MouseGlow>
          ))}
        </div>
      </div>
    </section>
  );
};

const CashoutSection = () => {
  return (
    <section id="cashout" className="py-32 relative overflow-hidden bg-white">
      <div className="absolute inset-0">
        <img src="/__mockup/images/glass-shapes-bg.png" alt="Glass shapes" className="w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-white/60 backdrop-blur-3xl" />
      </div>

      <div className="container mx-auto px-6 max-w-6xl relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
             initial={{ opacity: 0, x: -50 }}
             whileInView={{ opacity: 1, x: 0 }}
             viewport={{ once: true }}
             transition={{ duration: 0.8 }}
             className="relative"
          >
             <div className="aspect-[4/3] rounded-[3rem] overflow-hidden border border-white/50 bg-white/20 p-8 shadow-2xl flex items-center justify-center relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100/30 to-purple-100/30" />
                <motion.img 
                  animate={{ y: [-15, 15, -15], rotateZ: [-2, 2, -2] }}
                  transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
                  src="/__mockup/images/glass-giftcard.png" 
                  alt="Glass Gift Card" 
                  className="w-[80%] h-auto drop-shadow-2xl relative z-10"
                />
             </div>
          </motion.div>

          <div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6"
            >
              Your rewards, your way. <br/> Instantly.
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-lg text-slate-600 mb-8 leading-relaxed"
            >
              Convert your coins into real-world value. Choose from over 50+ gift cards, direct crypto deposits, or PayPal cash. No hidden fees, no waiting periods.
            </motion.p>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
               {['PayPal Cash', 'Bitcoin & Ethereum', 'Amazon Gift Cards', 'Steam & Gaming', 'Virtual Visa', 'Bank Transfer'].map((item, i) => (
                 <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + (i * 0.05) }}
                    className="flex items-center gap-2"
                 >
                   <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                     <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                   </div>
                   <span className="text-slate-700 font-medium">{item}</span>
                 </motion.div>
               ))}
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
            >
              <Button size="lg" className="rounded-full bg-slate-900 text-white shadow-lg">
                View All Options
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

const LeaderboardSection = () => {
  const users = [
    { name: "Alex R.", earned: "$4,250", avatar: "AR", color: "from-amber-200 to-yellow-400" },
    { name: "Sarah M.", earned: "$3,820", avatar: "SM", color: "from-slate-200 to-slate-400" },
    { name: "James T.", earned: "$2,910", avatar: "JT", color: "from-orange-200 to-orange-400" },
    { name: "Emily C.", earned: "$2,100", avatar: "EC", color: "from-blue-100 to-blue-200" },
    { name: "Michael B.", earned: "$1,850", avatar: "MB", color: "from-purple-100 to-purple-200" },
  ];

  return (
    <section id="leaderboard" className="py-32 relative bg-slate-50/50">
      <div className="container mx-auto px-6 max-w-4xl relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-6">Compete and conquer.</h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Top earners every week and month receive massive coin bonuses. Your dedication is rewarded.
          </p>
        </div>

        <GlassCard className="p-2! bg-white/40">
          <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-8 shadow-sm border border-white">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold text-slate-800">Monthly Top 5</h3>
              <div className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-sm font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                Live Updates
              </div>
            </div>
            <div className="space-y-3">
              {users.map((user, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.01, x: 10 }}
                  className="flex items-center justify-between p-5 rounded-2xl bg-white border border-slate-100 shadow-sm transition-all hover:shadow-md cursor-pointer group"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-10 text-center font-bold text-slate-400 group-hover:text-blue-500 transition-colors">
                      #{i + 1}
                    </div>
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${user.color} flex items-center justify-center font-bold text-slate-700 shadow-inner`}>
                      {user.avatar}
                    </div>
                    <div className="font-semibold text-lg text-slate-800">{user.name}</div>
                  </div>
                  <div className="font-bold text-xl text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl">
                    {user.earned}
                  </div>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-8 text-center">
              <Button variant="ghost" className="text-blue-600 font-semibold hover:bg-blue-50 rounded-full px-6">
                View Full Leaderboard <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

const CTASection = () => {
  return (
    <section className="py-32 relative overflow-hidden bg-slate-900 text-white">
      {/* Decorative meshes */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-blue-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
      
      <div className="container mx-auto px-6 relative z-10 text-center max-w-3xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-400 to-indigo-600 rounded-3xl flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(59,130,246,0.5)]">
             <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-5xl md:text-7xl font-bold mb-8 tracking-tight">Ready to elevate your earnings?</h2>
          <p className="text-xl text-slate-300 mb-12 font-light">Join over 2 million users turning their free time into premium rewards. Setup takes less than 30 seconds.</p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button size="lg" className="h-14 px-10 rounded-full text-lg bg-white text-slate-900 hover:bg-slate-100 shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-105 transition-transform">
              Create Free Account
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="bg-slate-900 border-t border-white/10 text-slate-400 py-16 relative z-10">
    <div className="container mx-auto px-6 max-w-6xl">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-xl text-white">MasterCashu</span>
          </div>
          <p className="text-slate-400 max-w-sm text-lg font-light">The premium rewards platform redefining how you earn online.</p>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-6">Platform</h4>
          <ul className="space-y-4">
            <li><a href="#" className="hover:text-blue-400 transition-colors">Offerwalls</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Surveys</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Leaderboard</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Withdrawals</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-6">Legal</h4>
          <ul className="space-y-4">
            <li><a href="#" className="hover:text-blue-400 transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-blue-400 transition-colors">Contact Us</a></li>
          </ul>
        </div>
      </div>
      <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm">
          © {new Date().getFullYear()} MasterCashu. All rights reserved.
        </div>
        <div className="flex gap-4">
          {/* Social icons placeholders */}
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer" />
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer" />
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer" />
        </div>
      </div>
    </div>
  </footer>
);

export function LiquidGlass() {
  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans selection:bg-blue-200 selection:text-blue-900">
      <Navbar />
      <HeroSection />
      <MarqueeSection />
      <FeaturesSection />
      <CashoutSection />
      <LeaderboardSection />
      <CTASection />
      <Footer />
    </div>
  );
}
