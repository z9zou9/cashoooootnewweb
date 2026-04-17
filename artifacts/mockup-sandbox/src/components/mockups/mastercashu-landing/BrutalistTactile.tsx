import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, AnimatePresence, useSpring } from "framer-motion";
import { ArrowRight, Flame, Trophy, Wallet, Zap, Target, Users, CheckCircle2, ChevronDown, DollarSign } from "lucide-react";

export function BrutalistTactile() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[#f4f4f0] text-[#0a0a0a] font-sans selection:bg-[#e62e00] selection:text-[#f4f4f0] overflow-hidden"
      style={{
        backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' viewBox=\'0 0 100 100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.8\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100\' height=\'100\' filter=\'url(%23noise)\' opacity=\'0.04\'/%3E%3C/svg%3E")'
      }}
    >
      <NavBar />
      <main>
        <HeroSection />
        <Ticker text="REAL MONEY. NO GIMMICKS. NO BULLSH*T. WITHDRAW TODAY. " reverse={false} />
        <HowItWorksSection />
        <FeaturesSection />
        <LeaderboardSection />
        <Ticker text="CRYPTO. PAYPAL. GIFT CARDS. INSTANT PAYOUTS. " reverse={true} />
        <StatsSection />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  );
}

function NavBar() {
  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="fixed top-0 left-0 right-0 z-50 p-4 mix-blend-difference text-white pointer-events-none"
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center pointer-events-auto">
        <a href="#" className="text-2xl font-black tracking-tighter uppercase border-2 border-white px-2 py-1 hover:bg-white hover:text-black transition-colors">
          MasterCashu
        </a>
        <div className="hidden md:flex gap-8 font-bold uppercase tracking-widest text-sm">
          {["Offers", "Surveys", "Leaderboard", "Cashout"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="relative group overflow-hidden">
              <span className="block group-hover:-translate-y-full transition-transform duration-300">{item}</span>
              <span className="block absolute top-0 left-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 text-[#e62e00]">{item}</span>
            </a>
          ))}
        </div>
        <BrutalButton>Get Started</BrutalButton>
      </div>
    </motion.nav>
  );
}

function HeroSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  return (
    <section ref={ref} className="relative min-h-[90vh] pt-32 pb-20 px-4 md:px-8 flex items-center max-w-7xl mx-auto">
      <div className="grid md:grid-cols-2 gap-12 items-center w-full">
        <div className="relative z-10 space-y-8">
          <motion.div
            initial={{ opacity: 0, rotate: -5, scale: 0.8 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="absolute -top-12 -left-8 w-32 h-32 md:w-48 md:h-48 z-20 pointer-events-none"
          >
            <img src="/__mockup/images/brutalist-sticker.png" alt="Certified" className="w-full h-full object-contain drop-shadow-[4px_4px_0px_#0a0a0a]" />
          </motion.div>
          
          <h1 className="text-7xl md:text-8xl lg:text-[10rem] font-black uppercase leading-[0.85] tracking-tighter relative">
            <motion.span 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring" }}
              className="block text-transparent [-webkit-text-stroke:2px_#0a0a0a]"
            >
              EARN
            </motion.span>
            <motion.span 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="block"
            >
              REAL
            </motion.span>
            <motion.span 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
              className="block text-[#e62e00]"
            >
              CASH.
            </motion.span>
          </h1>
          
          <motion.p 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="text-xl md:text-2xl font-bold max-w-md border-l-4 border-[#0a0a0a] pl-6 py-2 bg-white shadow-[4px_4px_0px_#0a0a0a]"
          >
            No points. No gems. No BS. 
            Do tasks, get paid. Straight to your wallet.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-6"
          >
            <BrutalButton size="lg" className="bg-[#e62e00] text-white text-xl border-[#0a0a0a]">
              Start Earning Now <ArrowRight className="inline ml-2" />
            </BrutalButton>
          </motion.div>
        </div>
        
        <motion.div 
          style={{ y }}
          initial={{ opacity: 0, scale: 0.9, rotate: 5 }}
          animate={{ opacity: 1, scale: 1, rotate: -2 }}
          transition={{ delay: 0.3, type: "spring", bounce: 0.4 }}
          className="relative h-[60vh] md:h-[80vh] w-full border-4 border-[#0a0a0a] bg-white shadow-[16px_16px_0px_#0a0a0a] overflow-hidden group"
        >
          <motion.div 
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.4 }}
            className="w-full h-full"
          >
            <img 
              src="/__mockup/images/brutalist-hero-art.png" 
              alt="Wad of Cash" 
              className="w-full h-full object-cover mix-blend-multiply"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/20 to-transparent mix-blend-multiply pointer-events-none" />
          
          {/* Decorative elements */}
          <motion.div 
            animate={{ rotate: [12, 16, 12] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="absolute top-4 right-4 bg-[#e62e00] text-white font-black px-4 py-2 text-2xl shadow-[4px_4px_0px_#0a0a0a] border-2 border-[#0a0a0a]"
          >
            $$$
          </motion.div>
          <motion.div 
            animate={{ rotate: [-6, -2, -6] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="absolute bottom-8 left-[-1rem] bg-white text-[#0a0a0a] font-bold px-6 py-3 text-lg shadow-[8px_8px_0px_#0a0a0a] border-4 border-[#0a0a0a]"
          >
            WITHDRAW TODAY
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function Ticker({ text, reverse = false }: { text: string, reverse?: boolean }) {
  return (
    <div className="w-full overflow-hidden bg-[#0a0a0a] text-white py-4 md:py-6 border-y-4 border-[#e62e00] -rotate-1 relative z-20 shadow-[0_8px_0px_#e62e00]">
      <div className="flex whitespace-nowrap">
        <motion.div
          animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
          transition={{ ease: "linear", duration: 15, repeat: Infinity }}
          className="flex text-4xl md:text-6xl font-black uppercase tracking-widest"
        >
          {Array(4).fill(text).map((t, i) => (
            <span key={i} className="px-8">{t}</span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

function HowItWorksSection() {
  const steps = [
    { num: "01", title: "Sign Up", desc: "Takes 10 seconds. We don't need your life story." },
    { num: "02", title: "Complete Offers", desc: "Play games, take surveys, watch videos. Pick your poison." },
    { num: "03", title: "Cash Out", desc: "Crypto, PayPal, Gift Cards. Instant delivery." }
  ];

  return (
    <section className="py-32 px-4 md:px-8 bg-white relative">
      <div className="max-w-7xl mx-auto">
        <motion.h2 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="text-6xl md:text-8xl font-black uppercase mb-20 text-center"
        >
          THE DRILL
        </motion.h2>
        
        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: i * 0.2 }}
              className="relative group"
            >
              <div className="text-[8rem] md:text-[12rem] font-serif font-black text-transparent [-webkit-text-stroke:2px_#e62e00] leading-none absolute -top-16 -left-8 z-0 opacity-20 group-hover:opacity-100 transition-opacity group-hover:-translate-y-4 group-hover:-rotate-6 duration-300 pointer-events-none">
                {step.num}
              </div>
              <div className="bg-[#f4f4f0] border-4 border-[#0a0a0a] p-8 md:p-12 relative z-10 shadow-[8px_8px_0px_#0a0a0a] group-hover:shadow-[16px_16px_0px_#e62e00] group-hover:-translate-y-2 group-hover:-translate-x-2 transition-all duration-300">
                <h3 className="text-3xl md:text-4xl font-bold mb-4 uppercase">{step.title}</h3>
                <p className="text-xl font-medium">{step.desc}</p>
                <div className="mt-8 w-12 h-12 rounded-full border-4 border-[#0a0a0a] flex items-center justify-center bg-white group-hover:bg-[#e62e00] group-hover:text-white transition-colors">
                  <ArrowRight className="w-6 h-6" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    { icon: <Target className="w-8 h-8" />, title: "High-Paying Offers", color: "bg-[#e62e00]" },
    { icon: <Zap className="w-8 h-8" />, title: "Instant Withdrawals", color: "bg-[#00ffcc]" },
    { icon: <Users className="w-8 h-8" />, title: "30% Referral Cut", color: "bg-[#ff00ff]" },
    { icon: <Flame className="w-8 h-8" />, title: "Daily Streaks", color: "bg-[#ffff00]" },
  ];

  return (
    <section id="offers" className="py-32 px-4 md:px-8 bg-[#0a0a0a] text-white relative overflow-hidden border-b-8 border-white">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none opacity-10">
        <motion.div 
          animate={{ x: [0, -100, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="w-[150vw] h-[10px] bg-white absolute top-1/4 -rotate-45" 
        />
        <motion.div 
          animate={{ x: [0, 100, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="w-[150vw] h-[10px] bg-white absolute top-2/4 -rotate-45" 
        />
        <motion.div 
          animate={{ x: [0, -50, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="w-[150vw] h-[10px] bg-white absolute top-3/4 -rotate-45" 
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
          <motion.h2 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-6xl md:text-8xl font-black uppercase max-w-2xl leading-[0.9]"
          >
            NO WEAK <br/>
            <span className="text-transparent [-webkit-text-stroke:2px_#e62e00]">PAYOUTS.</span>
          </motion.h2>
          <BrutalButton className="bg-white text-black hover:bg-[#e62e00] hover:text-white mb-2 group">
            View All Methods
            <ArrowRight className="inline ml-2 group-hover:translate-x-1 transition-transform" />
          </BrutalButton>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05, rotate: i % 2 === 0 ? 2 : -2 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, type: "spring", stiffness: 300 }}
              className="bg-[#1a1a1a] border-4 border-white p-6 relative group cursor-pointer"
            >
              <div className={`absolute -top-4 -right-4 w-12 h-12 ${f.color} border-4 border-white flex items-center justify-center text-black shadow-[4px_4px_0px_#fff] group-hover:rotate-12 transition-transform`}>
                {f.icon}
              </div>
              <h3 className="text-2xl font-bold uppercase mt-8 pr-4 group-hover:text-[#e62e00] transition-colors">{f.title}</h3>
              <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity text-sm font-bold tracking-widest text-gray-400">
                LEARN MORE →
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LeaderboardSection() {
  const users = [
    { rank: 1, name: "CryptoKing99", earned: "$1,245.50", streak: 45 },
    { rank: 2, name: "HustleHarder", earned: "$890.20", streak: 12 },
    { rank: 3, name: "SurveyMaster", earned: "$650.00", streak: 28 },
    { rank: 4, name: "OfferJunkie", earned: "$420.75", streak: 5 },
    { rank: 5, name: "NewKidOnBlock", earned: "$210.00", streak: 2 },
  ];

  return (
    <section id="leaderboard" className="py-32 px-4 md:px-8 bg-[#f4f4f0] relative">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-block bg-[#e62e00] text-white px-4 py-2 font-black text-xl mb-6 -rotate-2 border-2 border-[#0a0a0a] shadow-[4px_4px_0px_#0a0a0a]">
            WALL OF FAME
          </div>
          <h2 className="text-5xl md:text-7xl font-black uppercase">TOP EARNERS</h2>
        </motion.div>

        <div className="space-y-4">
          {users.map((user, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.02, x: 10 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, type: "spring" }}
              className={`flex items-center justify-between p-4 md:p-6 border-4 border-[#0a0a0a] bg-white shadow-[4px_4px_0px_#0a0a0a] ${i === 0 ? 'bg-[#ffff00]' : ''}`}
            >
              <div className="flex items-center gap-6">
                <div className={`w-12 h-12 flex items-center justify-center text-2xl font-black border-2 border-[#0a0a0a] ${i < 3 ? 'bg-[#0a0a0a] text-white' : 'bg-transparent text-[#0a0a0a]'}`}>
                  #{user.rank}
                </div>
                <div>
                  <div className="font-bold text-xl uppercase">{user.name}</div>
                  <div className="text-sm font-bold text-gray-500 flex items-center gap-1">
                    <Flame className="w-4 h-4 text-[#e62e00]" /> {user.streak} Day Streak
                  </div>
                </div>
              </div>
              <div className="text-2xl md:text-3xl font-black text-[#e62e00] tracking-tighter">
                {user.earned}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  return (
    <section className="py-32 px-4 md:px-8 bg-[#e62e00] relative border-y-8 border-[#0a0a0a]">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-3 gap-12 text-center">
          <StatBox value="$2.4M+" label="Paid Out" delay={0.1} />
          <StatBox value="150K+" label="Hustlers" delay={0.2} />
          <StatBox value="< 5m" label="Avg Cashout Time" delay={0.3} />
        </div>
      </div>
    </section>
  );
}

function StatBox({ value, label, delay }: { value: string, label: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, type: "spring", bounce: 0.5 }}
      className="bg-white border-4 border-[#0a0a0a] p-8 md:p-12 shadow-[8px_8px_0px_#0a0a0a] transform hover:-translate-y-2 hover:-translate-x-2 hover:shadow-[16px_16px_0px_#0a0a0a] transition-all cursor-default"
    >
      <motion.div 
        initial={{ scale: 0.5 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: delay + 0.2, type: "spring" }}
        className="text-5xl md:text-7xl font-black text-[#0a0a0a] mb-2"
      >
        {value}
      </motion.div>
      <div className="text-xl md:text-2xl font-bold uppercase text-[#e62e00] tracking-widest">{label}</div>
    </motion.div>
  );
}

function FaqSection() {
  const faqs = [
    { q: "Is this actually legit?", a: "Yes. We partner with ad networks and market research companies. They pay us when you do tasks, we pass the cut to you." },
    { q: "How long until I get paid?", a: "Most cashouts are processed within 5 minutes. Crypto is instant after network confirmations." },
    { q: "What's the minimum withdrawal?", a: "Just $5. None of that 'wait until you hit $100' nonsense." }
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-32 px-4 md:px-8 bg-white relative">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-5xl md:text-7xl font-black uppercase mb-16 text-center">NO BS FAQ</h2>
        
        <div className="space-y-6">
          {faqs.map((faq, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="border-4 border-[#0a0a0a] bg-[#f4f4f0] shadow-[4px_4px_0px_#0a0a0a] overflow-hidden"
            >
              <button 
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full p-6 text-left flex justify-between items-center font-bold text-xl uppercase hover:bg-white transition-colors"
              >
                {faq.q}
                <motion.div animate={{ rotate: openIndex === i ? 180 : 0 }}>
                  <ChevronDown className="w-6 h-6" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t-4 border-[#0a0a0a] bg-white"
                  >
                    <p className="p-6 text-lg font-medium">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaSection() {
  return (
    <section className="py-40 px-4 md:px-8 bg-[#f4f4f0] relative overflow-hidden flex items-center justify-center min-h-[80vh]">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        className="absolute w-[800px] h-[800px] border-[40px] border-[#0a0a0a] opacity-5 rounded-full pointer-events-none"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute w-[600px] h-[600px] border-[20px] border-[#e62e00] opacity-5 rounded-full pointer-events-none"
      />
      
      <div className="relative z-10 text-center max-w-4xl mx-auto">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="flex justify-center mb-8">
            <DollarSign className="w-24 h-24 text-[#e62e00] drop-shadow-[4px_4px_0px_#0a0a0a]" />
          </div>
          <h2 className="text-7xl md:text-9xl font-black uppercase leading-[0.8] mb-12">
            STOP <br/>
            <span className="text-[#e62e00] underline decoration-[10px] md:decoration-[20px] underline-offset-8">WAITING.</span>
          </h2>
          
          <BrutalButton size="xl" className="bg-[#0a0a0a] text-white hover:bg-[#e62e00] text-2xl md:text-4xl px-12 py-8 group">
            CREATE ACCOUNT
            <ArrowRight className="inline ml-4 group-hover:translate-x-2 transition-transform" />
          </BrutalButton>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white py-12 px-4 md:px-8 border-t-8 border-white relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
        <img src="/__mockup/images/brutalist-sticker.png" className="w-64 h-64 grayscale invert" alt="" />
      </div>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
        <div className="text-4xl font-black uppercase tracking-tighter hover:text-[#e62e00] transition-colors cursor-pointer">MasterCashu</div>
        <div className="flex gap-6 font-bold uppercase text-sm">
          <a href="#" className="hover:text-[#e62e00] transition-colors underline underline-offset-4 decoration-2">Terms</a>
          <a href="#" className="hover:text-[#e62e00] transition-colors underline underline-offset-4 decoration-2">Privacy</a>
          <a href="#" className="hover:text-[#e62e00] transition-colors underline underline-offset-4 decoration-2">Support</a>
        </div>
        <div className="text-gray-500 font-bold uppercase text-xs">
          © {new Date().getFullYear()} Real Money. No Gimmicks.
        </div>
      </div>
    </footer>
  );
}

// Reusable brutalist button
interface BrutalButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

function BrutalButton({ children, className = "", size = "md", ...props }: BrutalButtonProps) {
  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-xl",
    xl: "px-12 py-6 text-3xl"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, x: -2, y: -2 }}
      whileTap={{ scale: 0.98, x: 2, y: 2, boxShadow: "0px 0px 0px #0a0a0a" }}
      className={`
        relative font-black uppercase tracking-wider
        border-4 border-[#0a0a0a] bg-white text-[#0a0a0a]
        shadow-[4px_4px_0px_#0a0a0a]
        hover:shadow-[8px_8px_0px_#0a0a0a]
        transition-all duration-200
        ${sizeClasses[size]}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.button>
  );
}
