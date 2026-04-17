import React, { useRef, useEffect, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronRight, Lock, Star, TrendingUp, Shield, ArrowUpRight } from "lucide-react";

// --- Hooks & Utils ---

function useParallax(value: any, distance: number) {
  return useTransform(value, [0, 1], [-distance, distance]);
}

const SplitText = ({ children, delay = 0 }: { children: string; delay?: number }) => {
  const words = children.split(" ");
  return (
    <span className="inline-block">
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.25em]">
          <motion.span
            className="inline-block"
            initial={{ y: "100%", opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{
              duration: 0.8,
              ease: [0.16, 1, 0.3, 1],
              delay: delay + i * 0.04,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

// --- Components ---

const Nav = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 border-b ${
        scrolled ? "bg-[#f9f8f6]/90 backdrop-blur-md border-[#0a0a0a]/10" : "bg-transparent border-transparent"
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="font-serif text-xl font-medium tracking-wide text-[#0a0a0a]">
          M.CASHU
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm uppercase tracking-widest text-[#0a0a0a]/70 font-sans">
          <a href="#offerings" className="hover:text-[#0a0a0a] transition-colors">Offerings</a>
          <a href="#society" className="hover:text-[#0a0a0a] transition-colors">Society</a>
          <a href="#wealth" className="hover:text-[#0a0a0a] transition-colors">Wealth</a>
        </div>
        <button className="group relative px-6 py-2 overflow-hidden border border-[#0a0a0a] text-[#0a0a0a] text-sm uppercase tracking-widest font-sans transition-all hover:text-[#f9f8f6]">
          <span className="relative z-10">Request Access</span>
          <div className="absolute inset-0 bg-[#0a0a0a] translate-y-[100%] group-hover:translate-y-0 transition-transform duration-500 ease-[0.16,1,0.3,1]" />
        </button>
      </div>
    </motion.nav>
  );
};

const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useParallax(scrollYProgress, 150);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-[100svh] bg-[#f9f8f6] text-[#0a0a0a] pt-32 pb-20 flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]" 
           style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}>
      </div>
      
      <motion.div style={{ y, opacity }} className="relative z-10 w-full max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="uppercase tracking-[0.3em] text-xs font-sans text-[#4a0404] mb-8 border-b border-[#4a0404] pb-2"
        >
          By Invitation Only
        </motion.div>
        
        <h1 className="font-serif text-6xl md:text-8xl lg:text-9xl leading-[0.9] tracking-tight mb-8">
          <SplitText>The Standard</SplitText><br />
          <span className="italic font-light text-[#0a0a0a]/80"><SplitText delay={0.2}>of Earning.</SplitText></span>
        </h1>
        
        <motion.p 
          className="font-sans text-lg md:text-xl text-[#0a0a0a]/60 max-w-xl mx-auto font-light leading-relaxed mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8 }}
        >
          MasterCashu is a private syndicate for individuals who value their time. Premium allocations, high-yield tasks, instant liquidity.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 1 }}
        >
          <button className="group relative bg-[#0a0a0a] text-[#f9f8f6] px-10 py-5 flex items-center gap-4 overflow-hidden">
            <span className="relative z-10 uppercase tracking-widest text-sm font-sans">Submit Application</span>
            <span className="relative z-10 group-hover:translate-x-1 transition-transform duration-300">
              <ArrowRight size={18} />
            </span>
            <div className="absolute inset-0 bg-[#d4af37] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-[0.16,1,0.3,1]" />
          </button>
        </motion.div>
      </motion.div>

      {/* Decorative Image */}
      <motion.div 
        className="absolute bottom-0 right-0 w-1/3 max-w-[500px] h-[60vh] z-0 hidden lg:block"
        initial={{ y: "100%" }}
        animate={{ y: "10%" }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
      >
        <img 
          src="/__mockup/images/editorial-hero.png" 
          alt="Abstract luxury" 
          className="w-full h-full object-cover object-left-top grayscale opacity-50 mix-blend-multiply"
        />
      </motion.div>
    </section>
  );
};

const Marquee = () => {
  return (
    <div className="w-full bg-[#0a0a0a] text-[#d4af37] py-6 overflow-hidden border-y border-[#d4af37]/20 flex items-center">
      <motion.div 
        className="flex whitespace-nowrap font-serif text-2xl italic pr-8"
        animate={{ x: [0, -1000] }}
        transition={{ repeat: Infinity, ease: "linear", duration: 20 }}
      >
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center gap-8 px-8">
            <span>A. Dupont withdrew $4,200</span>
            <span className="text-xs text-[#d4af37]/50">✦</span>
            <span>M. Chen completed Sovereign Survey</span>
            <span className="text-xs text-[#d4af37]/50">✦</span>
            <span>E. Wright entered Top 10</span>
            <span className="text-xs text-[#d4af37]/50">✦</span>
            <span>J. Rossi liquidated 1.2 ETH</span>
            <span className="text-xs text-[#d4af37]/50">✦</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

const Philosophy = () => {
  return (
    <section className="bg-[#f9f8f6] text-[#0a0a0a] py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          <div className="lg:col-span-5 font-sans">
            <motion.h2 
              className="text-xs uppercase tracking-[0.2em] mb-12 border-b border-[#0a0a0a] pb-4 inline-block"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              Our Philosophy
            </motion.h2>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              <img 
                src="/__mockup/images/editorial-tasks.png" 
                alt="Elegant pen and paper" 
                className="w-full aspect-[3/4] object-cover filter grayscale hover:grayscale-0 transition-all duration-700"
              />
              <p className="text-xs mt-4 text-[#0a0a0a]/50 uppercase tracking-widest text-right">Fig. 01 — The Instrument</p>
            </motion.div>
          </div>
          
          <div className="lg:col-span-7 lg:pt-32">
            <h3 className="font-serif text-4xl md:text-5xl leading-tight mb-12">
              <SplitText>We believe that</SplitText><br/>
              <span className="italic"><SplitText delay={0.2}>attention is currency.</SplitText></span><br/>
              <SplitText delay={0.4}>Stop giving it away.</SplitText>
            </h3>
            
            <div className="space-y-8 font-sans font-light text-[#0a0a0a]/70 text-lg max-w-xl">
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6, duration: 0.8 }}
              >
                The digital economy is built on your time and your data. Traditional rewards platforms offer pennies for hours of labor. We saw a fundamentally broken system and rebuilt it for the discerning individual.
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                MasterCashu partners exclusively with tier-one research firms, institutional brands, and elite focus groups to provide allocations that respect your intrinsic value.
              </motion.p>
            </div>
            
            <motion.div
              className="mt-16 flex items-center gap-6"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.9, duration: 0.8 }}
            >
              <div className="w-16 h-[1px] bg-[#0a0a0a]" />
              <span className="font-serif italic text-xl">The Vanguard</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    { num: "01", title: "Curated Allocations", desc: "Access high-yield focus groups and institutional surveys. No micro-tasks. No filler." },
    { num: "02", title: "Instant Liquidity", desc: "Withdraw to cold storage, wire transfer, or digital wallets immediately upon clearance." },
    { num: "03", title: "The Syndicate", desc: "Gain multiplier benefits by inviting vetted peers to the platform. Wealth is collaborative." }
  ];

  return (
    <section id="offerings" className="bg-[#0a0a0a] text-[#f9f8f6] py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8">
          <h2 className="font-serif text-5xl md:text-7xl">
            <span className="italic text-[#d4af37]">Tactical</span><br/>
            Advantage
          </h2>
          <p className="font-sans font-light text-sm max-w-sm text-[#f9f8f6]/60 uppercase tracking-widest leading-loose">
            Engineered for maximum yield, minimum friction. A bespoke environment for the modern earner.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-[#f9f8f6]/20">
          {features.map((feat, i) => (
            <motion.div 
              key={feat.num}
              className="group relative p-8 md:p-12 border-b md:border-b-0 md:border-r border-[#f9f8f6]/20 last:border-0 hover:bg-[#111] transition-colors duration-500 cursor-pointer"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2, duration: 0.8 }}
            >
              <div className="font-serif text-6xl md:text-8xl text-[#f9f8f6]/10 mb-8 transition-colors duration-500 group-hover:text-[#d4af37]/30">
                {feat.num}
              </div>
              <h3 className="font-serif text-2xl mb-6 group-hover:text-[#d4af37] transition-colors duration-500">
                {feat.title}
              </h3>
              <p className="font-sans font-light text-[#f9f8f6]/60 text-sm leading-relaxed mb-8">
                {feat.desc}
              </p>
              <div className="w-8 h-8 rounded-full border border-[#f9f8f6]/20 flex items-center justify-center group-hover:border-[#d4af37] group-hover:bg-[#d4af37] group-hover:text-[#0a0a0a] transition-all duration-500">
                <ArrowUpRight size={14} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Vault = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useParallax(scrollYProgress, 100);

  return (
    <section id="wealth" ref={ref} className="relative py-40 px-6 bg-[#050505] text-[#d4af37] overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 opacity-40 mix-blend-screen">
        <img 
          src="/__mockup/images/editorial-crypto.png" 
          alt="Abstract gold coins" 
          className="w-full h-full object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#0a0a0a]" />
      
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="w-24 h-24 mx-auto mb-12 border border-[#d4af37]/30 rotate-45 flex items-center justify-center backdrop-blur-sm"
        >
          <div className="w-16 h-16 border border-[#d4af37]/50 flex items-center justify-center">
            <Lock size={20} className="-rotate-45" />
          </div>
        </motion.div>
        
        <h2 className="font-serif text-5xl md:text-7xl mb-8">
          The <span className="italic">Vault</span>
        </h2>
        
        <p className="font-sans font-light text-[#f9f8f6]/80 text-xl leading-relaxed max-w-2xl mx-auto mb-16">
          Your earnings, your terms. Liquidate to Bitcoin, Ethereum, or fiat via bank wire. Uncompromising security, zero hidden fees.
        </p>
        
        <div className="flex flex-wrap justify-center gap-6">
          {["BTC", "ETH", "USDT", "WIRE", "ACH"].map((currency, i) => (
            <motion.div
              key={currency}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="px-8 py-3 border border-[#d4af37]/30 font-sans text-sm tracking-widest hover:bg-[#d4af37] hover:text-[#050505] transition-colors cursor-crosshair"
            >
              {currency}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const LeaderboardPreview = () => {
  const leaders = [
    { rank: "01", name: "Alexander W.", yield: "$12,450", status: "Elite" },
    { rank: "02", name: "Sophia M.", yield: "$11,200", status: "Elite" },
    { rank: "03", name: "Julian R.", yield: "$9,850", status: "Premium" },
  ];

  return (
    <section id="society" className="bg-[#f9f8f6] text-[#0a0a0a] py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div>
            <h2 className="font-serif text-6xl mb-8">
              The <span className="text-[#4a0404] italic">Inner</span><br/>Circle
            </h2>
            <p className="font-sans font-light text-[#0a0a0a]/70 mb-12 max-w-md">
              A transparent view of our top earners. The leaderboard resets monthly. The rewards for dominance are substantial.
            </p>
            
            <button className="group relative inline-flex items-center gap-4 text-sm uppercase tracking-widest font-sans font-medium overflow-hidden">
              <span className="relative z-10 group-hover:text-[#4a0404] transition-colors">View Complete Rankings</span>
              <div className="w-12 h-[1px] bg-[#0a0a0a] group-hover:bg-[#4a0404] transition-colors relative z-10" />
            </button>
          </div>
          
          <div className="space-y-4">
            {leaders.map((leader, i) => (
              <motion.div
                key={leader.rank}
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="group flex items-center justify-between p-6 border border-[#0a0a0a]/10 hover:border-[#4a0404] bg-white transition-all cursor-pointer hover:shadow-xl"
              >
                <div className="flex items-center gap-6">
                  <span className="font-serif text-3xl text-[#0a0a0a]/30 group-hover:text-[#4a0404] transition-colors">
                    {leader.rank}
                  </span>
                  <div>
                    <h4 className="font-sans font-medium">{leader.name}</h4>
                    <span className="text-xs uppercase tracking-widest text-[#0a0a0a]/50">
                      {leader.status}
                    </span>
                  </div>
                </div>
                <div className="font-serif text-xl group-hover:text-[#4a0404] transition-colors">
                  {leader.yield}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const CTA = () => {
  return (
    <section className="relative py-40 bg-[#0a0a0a] text-[#f9f8f6] text-center overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-30 mix-blend-luminosity">
        <img 
          src="/__mockup/images/editorial-vault.png" 
          alt="Dark marble" 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="relative z-10 max-w-3xl mx-auto px-6">
        <h2 className="font-serif text-6xl md:text-8xl mb-12">
          Apply for <span className="italic text-[#d4af37]">Access</span>
        </h2>
        <p className="font-sans font-light text-[#f9f8f6]/70 text-lg mb-12 max-w-xl mx-auto">
          Membership is currently capped. Applications are reviewed on a rolling basis. Quality over quantity, always.
        </p>
        
        <form className="max-w-md mx-auto relative group">
          <input 
            type="email" 
            placeholder="Enter your private email address" 
            className="w-full bg-transparent border-b border-[#f9f8f6]/30 py-4 px-2 text-center font-sans focus:outline-none focus:border-[#d4af37] transition-colors placeholder:text-[#f9f8f6]/30"
          />
          <button type="button" className="mt-12 w-full bg-[#f9f8f6] text-[#0a0a0a] py-5 uppercase tracking-widest text-sm font-medium hover:bg-[#d4af37] transition-colors">
            Request Invitation
          </button>
        </form>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-[#f9f8f6] text-[#0a0a0a] pt-20 pb-10 px-6 border-t border-[#0a0a0a]/10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end mb-20 gap-10">
        <div>
          <h2 className="font-serif text-3xl mb-4">M.CASHU</h2>
          <p className="font-sans text-xs uppercase tracking-widest text-[#0a0a0a]/50">
            The Earner's Syndicate
          </p>
        </div>
        
        <div className="flex gap-16 font-sans text-sm font-light">
          <div className="flex flex-col gap-3">
            <span className="font-medium uppercase tracking-widest text-xs mb-2">Platform</span>
            <a href="#" className="hover:text-[#4a0404] transition-colors">Offerings</a>
            <a href="#" className="hover:text-[#4a0404] transition-colors">Leaderboard</a>
            <a href="#" className="hover:text-[#4a0404] transition-colors">The Vault</a>
          </div>
          <div className="flex flex-col gap-3">
            <span className="font-medium uppercase tracking-widest text-xs mb-2">Legal</span>
            <a href="#" className="hover:text-[#4a0404] transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-[#4a0404] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#4a0404] transition-colors">AML Policy</a>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center pt-8 border-t border-[#0a0a0a]/10 font-sans text-xs text-[#0a0a0a]/40">
        <p>&copy; {new Date().getFullYear()} MasterCashu. All rights reserved.</p>
        <p className="mt-4 md:mt-0 uppercase tracking-widest">Swiss Precision, Global Reach</p>
      </div>
    </footer>
  );
};

export function EditorialLuxe() {
  return (
    <div className="bg-[#f9f8f6] min-h-screen font-sans selection:bg-[#4a0404] selection:text-[#f9f8f6]">
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Philosophy />
        <Features />
        <Vault />
        <LeaderboardPreview />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
