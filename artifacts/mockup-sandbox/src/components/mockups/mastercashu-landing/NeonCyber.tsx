import React, { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { 
  Gamepad2, 
  Terminal, 
  Cpu, 
  Zap, 
  Trophy, 
  Crosshairs, 
  Orbit, 
  Flame,
  ArrowRight,
  Menu,
  X,
  Wallet,
  Bitcoin,
  Gift,
  ChevronRight,
  ChevronDown
} from "lucide-react";

// --- CUSTOM STYLES ---
const customStyles = `
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&family=Syncopate:wght@400;700&display=swap');

.font-cyber {
  font-family: 'Syncopate', sans-serif;
}

.font-mono {
  font-family: 'Space Mono', monospace;
}

.bg-cyber-dark {
  background-color: #050505;
}

.text-neon-pink {
  color: #ff00ff;
  text-shadow: 0 0 5px #ff00ff, 0 0 10px #ff00ff, 0 0 20px #ff00ff;
}

.text-neon-cyan {
  color: #00ffff;
  text-shadow: 0 0 5px #00ffff, 0 0 10px #00ffff, 0 0 20px #00ffff;
}

.text-neon-violet {
  color: #8a2be2;
  text-shadow: 0 0 5px #8a2be2, 0 0 10px #8a2be2, 0 0 20px #8a2be2;
}

.border-neon-pink {
  border-color: #ff00ff;
  box-shadow: 0 0 10px rgba(255, 0, 255, 0.5), inset 0 0 10px rgba(255, 0, 255, 0.5);
}

.border-neon-cyan {
  border-color: #00ffff;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.5), inset 0 0 10px rgba(0, 255, 255, 0.5);
}

.bg-neon-pink {
  background-color: rgba(255, 0, 255, 0.1);
}

.bg-neon-cyan {
  background-color: rgba(0, 255, 255, 0.1);
}

.scanlines {
  position: relative;
}
.scanlines::before {
  content: " ";
  display: block;
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06));
  z-index: 50;
  background-size: 100% 2px, 3px 100%;
  pointer-events: none;
}

@keyframes glitch {
  0% { transform: translate(0) }
  20% { transform: translate(-2px, 2px) }
  40% { transform: translate(-2px, -2px) }
  60% { transform: translate(2px, 2px) }
  80% { transform: translate(2px, -2px) }
  100% { transform: translate(0) }
}

.glitch-hover:hover {
  animation: glitch 0.2s cubic-bezier(.25, .46, .45, .94) both infinite;
  color: #fff;
  text-shadow: 2px 0 #ff00ff, -2px 0 #00ffff;
}

.cyber-grid {
  background-image: linear-gradient(rgba(0, 255, 255, 0.2) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255, 0, 255, 0.2) 1px, transparent 1px);
  background-size: 40px 40px;
  background-position: center center;
  transform: perspective(500px) rotateX(60deg);
  transform-origin: top;
}

@keyframes scroll-x {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

.animate-scroll-x {
  animation: scroll-x 20s linear infinite;
}

.cyber-panel {
  background: rgba(5, 5, 5, 0.8);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.cyber-panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #00ffff, transparent);
  transform: translateX(-100%);
  transition: transform 0.5s;
}

.cyber-panel:hover::before {
  transform: translateX(100%);
}

.cyber-panel::after {
  content: '';
  position: absolute;
  bottom: 0;
  right: 0;
  width: 20px;
  height: 20px;
  border-bottom: 2px solid #ff00ff;
  border-right: 2px solid #ff00ff;
}
`;

// --- DATA ---
const NAV_LINKS = [
  { label: "OFFERWALLS", href: "#" },
  { label: "SURVEYS", href: "#" },
  { label: "LEADERBOARD", href: "#" },
  { label: "CASH OUT", href: "#" },
];

const RECENT_EARNINGS = [
  { user: "NeonNinja", amount: "$50.00", action: "Completed Survey" },
  { user: "CyberPunk99", amount: "0.05 BTC", action: "Cash Out" },
  { user: "ZeroCool", amount: "$15.00", action: "Offerwall Task" },
  { user: "AcidBurn", amount: "$100 Amazon", action: "Gift Card" },
  { user: "CrashOverride", amount: "$25.00", action: "Daily Streak" },
];

const FEATURES = [
  {
    icon: <Gamepad2 className="w-8 h-8 text-neon-cyan" />,
    title: "PLAY TO EARN",
    desc: "Download and play the hottest mobile games. Reach milestones and get paid in crypto or cash.",
  },
  {
    icon: <Terminal className="w-8 h-8 text-neon-pink" />,
    title: "SURVEY TERMINALS",
    desc: "Hack your opinions into profits. High-paying surveys matched to your demographic profile.",
  },
  {
    icon: <Orbit className="w-8 h-8 text-neon-violet" />,
    title: "DAILY STREAKS",
    desc: "Log in daily to stack multipliers. Don't break the chain or lose your bonus yields.",
  },
  {
    icon: <Zap className="w-8 h-8 text-neon-cyan" />,
    title: "INSTANT CASHOUT",
    desc: "No waiting. Withdraw to PayPal, Crypto wallets, or digital gift cards instantly 24/7.",
  },
];

const LEADERBOARD = [
  { rank: 1, user: "GhostInTheShell", earnings: "$4,250", avatar: "GH" },
  { rank: 2, user: "MuteCity", earnings: "$3,890", avatar: "MC" },
  { rank: 3, user: "NetRunner", earnings: "$3,100", avatar: "NR" },
  { rank: 4, user: "SynthWave", earnings: "$2,850", avatar: "SW" },
  { rank: 5, user: "DataCrash", earnings: "$2,400", avatar: "DC" },
];

// --- COMPONENTS ---

const CyberButton = ({ children, variant = "cyan", className = "", ...props }: any) => {
  const baseColor = variant === "cyan" ? "0, 255, 255" : variant === "pink" ? "255, 0, 255" : "138, 43, 226";
  const hexColor = variant === "cyan" ? "#00ffff" : variant === "pink" ? "#ff00ff" : "#8a2be2";
  
  return (
    <motion.button
      whileHover={{ scale: 1.05, textShadow: `0 0 8px ${hexColor}` }}
      whileTap={{ scale: 0.95 }}
      className={`relative px-6 py-3 font-cyber font-bold tracking-widest text-sm uppercase overflow-hidden group ${className}`}
      style={{
        border: `1px solid ${hexColor}`,
        color: hexColor,
        backgroundColor: `rgba(${baseColor}, 0.05)`,
        boxShadow: `0 0 10px rgba(${baseColor}, 0.2), inset 0 0 5px rgba(${baseColor}, 0.1)`
      }}
      {...props}
    >
      <span className="relative z-10 glitch-hover">{children}</span>
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `linear-gradient(45deg, transparent, rgba(${baseColor}, 0.2), transparent)` }}
      />
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l" style={{ borderColor: hexColor }} />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r" style={{ borderColor: hexColor }} />
    </motion.button>
  );
};

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 border-b border-cyan-500/20 bg-black/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex-shrink-0 flex items-center gap-2">
            <Cpu className="w-8 h-8 text-neon-cyan" />
            <span className="font-cyber font-bold text-2xl text-white tracking-wider">
              MASTER<span className="text-neon-pink">CASHU</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            {NAV_LINKS.map((link) => (
              <a 
                key={link.label} 
                href={link.href}
                className="font-mono text-sm text-gray-400 hover:text-neon-cyan transition-colors glitch-hover"
              >
                [{link.label}]
              </a>
            ))}
            <CyberButton variant="pink">LOGIN_</CyberButton>
            <CyberButton variant="cyan">SIGN UP_</CyberButton>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-neon-cyan">
              {isOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-b border-cyan-500/20 bg-black/95 overflow-hidden"
          >
            <div className="px-4 py-6 flex flex-col space-y-4">
              {NAV_LINKS.map((link) => (
                <a 
                  key={link.label} 
                  href={link.href}
                  className="font-mono text-lg text-gray-400 hover:text-neon-cyan border-b border-gray-800 pb-2"
                >
                  &gt; {link.label}
                </a>
              ))}
              <div className="flex flex-col gap-4 pt-4">
                <CyberButton variant="pink" className="w-full">LOGIN_</CyberButton>
                <CyberButton variant="cyan" className="w-full">SIGN UP_</CyberButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const LiveMarquee = () => {
  return (
    <div className="w-full bg-neon-pink/10 border-y border-neon-pink py-2 overflow-hidden flex whitespace-nowrap">
      <div className="animate-scroll-x flex space-x-8 items-center min-w-full font-mono text-sm">
        {[...RECENT_EARNINGS, ...RECENT_EARNINGS, ...RECENT_EARNINGS].map((item, i) => (
          <div key={i} className="flex items-center space-x-2">
            <span className="text-gray-400">[{item.user}]</span>
            <span className="text-neon-cyan">JUST EARNED</span>
            <span className="text-neon-pink font-bold">{item.amount}</span>
            <span className="text-gray-500 text-xs">VIA {item.action}</span>
            <span className="text-neon-violet mx-4">///</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Hero = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 200]);
  const y2 = useTransform(scrollY, [0, 500], [0, -100]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  return (
    <section className="relative min-h-screen pt-20 flex items-center justify-center overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/__mockup/images/hero-cyber.png" 
          alt="Cyberpunk City" 
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/80 to-[#050505]" />
      </div>

      {/* Grid Floor */}
      <div className="absolute bottom-0 left-0 w-full h-[40vh] z-0 overflow-hidden opacity-40">
        <div className="w-full h-[200%] cyber-grid" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col space-y-8"
          >
            <div className="inline-flex items-center space-x-2 border border-neon-cyan bg-cyan-950/30 px-4 py-2 w-fit rounded-full">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-neon-cyan"></span>
              </span>
              <span className="font-mono text-xs text-cyan-400 uppercase tracking-wider">System Online • 42,091 Users Active</span>
            </div>

            <h1 className="font-cyber text-5xl sm:text-7xl font-bold leading-tight text-white">
              MONETIZE <br/>
              YOUR <span className="text-neon-pink glitch-hover block">ATTENTION.</span>
            </h1>
            
            <p className="font-mono text-gray-400 text-lg max-w-lg leading-relaxed">
              Enter the ultimate reward matrix. Complete tasks, conquer offerwalls, and extract real value from the digital realm. Crypto, Cash, Gift Cards. Instant payout.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <CyberButton variant="pink" className="py-4 text-lg">
                <span className="flex items-center gap-2">
                  START EARNING <ArrowRight className="w-5 h-5" />
                </span>
              </CyberButton>
              <CyberButton variant="cyan" className="py-4 text-lg">
                VIEW WALLS
              </CyberButton>
            </div>

            <div className="flex items-center gap-6 pt-8 font-mono text-sm text-gray-500">
              <div className="flex flex-col">
                <span className="text-neon-cyan font-bold text-xl">$4.2M+</span>
                <span>PAID OUT</span>
              </div>
              <div className="h-8 w-px bg-gray-800" />
              <div className="flex flex-col">
                <span className="text-neon-pink font-bold text-xl">&lt;1 MIN</span>
                <span>AVG CASHOUT</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            style={{ y: y2, opacity }}
            className="relative hidden lg:block"
          >
            <motion.div
              animate={{ 
                y: [0, -20, 0],
                rotateZ: [0, 2, -2, 0]
              }}
              transition={{ 
                duration: 6, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="relative z-20"
            >
              <img 
                src="/__mockup/images/cyber-phone.png" 
                alt="Holographic UI" 
                className="w-full max-w-md mx-auto filter drop-shadow-[0_0_30px_rgba(0,255,255,0.3)]"
              />
            </motion.div>

            {/* Floating coins */}
            <motion.img 
              src="/__mockup/images/cyber-coin.png"
              alt="Coin"
              className="absolute top-10 -left-10 w-24 h-24 z-30 filter drop-shadow-[0_0_15px_rgba(255,0,255,0.6)]"
              animate={{ y: [0, 30, 0], rotate: [0, 360] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            />
            <motion.img 
              src="/__mockup/images/cyber-coin.png"
              alt="Coin"
              className="absolute bottom-20 -right-10 w-32 h-32 z-10 filter drop-shadow-[0_0_20px_rgba(0,255,255,0.6)]"
              animate={{ y: [0, -40, 0], rotate: [360, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const FeaturesSection = () => {
  return (
    <section className="py-24 relative z-10 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-cyber text-3xl md:text-5xl text-white mb-4">
            SYSTEM <span className="text-neon-cyan">CAPABILITIES</span>
          </h2>
          <p className="font-mono text-gray-400">Multiple vectors for extraction.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              whileHover={{ y: -10 }}
              className="cyber-panel p-6 group cursor-pointer"
            >
              <div className="mb-6 p-4 bg-black/50 inline-block border border-gray-800 rounded-sm group-hover:border-neon-pink transition-colors">
                {feature.icon}
              </div>
              <h3 className="font-cyber text-xl text-white mb-3 group-hover:text-neon-cyan transition-colors">{feature.title}</h3>
              <p className="font-mono text-sm text-gray-400 leading-relaxed">
                {feature.desc}
              </p>
              <div className="mt-6 flex items-center text-neon-pink font-mono text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                ACCESS_MODULE <ArrowRight className="w-3 h-3 ml-2" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const LeaderboardSection = () => {
  return (
    <section className="py-24 relative z-10 border-t border-b border-gray-900 bg-black overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-neon-violet/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="inline-flex items-center space-x-2 text-neon-violet font-mono text-sm">
              <Trophy className="w-4 h-4" />
              <span>ELITE_OPERATIVES</span>
            </div>
            <h2 className="font-cyber text-4xl md:text-6xl text-white leading-tight">
              CLIMB THE <br/>
              <span className="text-neon-violet">RANKS.</span>
            </h2>
            <p className="font-mono text-gray-400 text-lg">
              Compete in daily, weekly, and monthly tournaments. Top earners receive massive coin multipliers and exclusive profile badges. Are you the ultimate earner?
            </p>
            <ul className="space-y-4 font-mono text-gray-300">
              <li className="flex items-center gap-3">
                <Crosshairs className="w-5 h-5 text-neon-pink" /> Daily $100 Prize Pool
              </li>
              <li className="flex items-center gap-3">
                <Crosshairs className="w-5 h-5 text-neon-cyan" /> Weekly $1,000 Prize Pool
              </li>
              <li className="flex items-center gap-3">
                <Crosshairs className="w-5 h-5 text-neon-violet" /> Monthly $5,000 Prize Pool
              </li>
            </ul>
            <CyberButton variant="violet">VIEW LEADERBOARD</CyberButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="cyber-panel p-1 border-neon-violet"
          >
            <div className="bg-black/90 p-6 sm:p-8">
              <div className="flex justify-between items-end border-b border-gray-800 pb-4 mb-6">
                <span className="font-cyber text-white">GLOBAL_TOP_5</span>
                <span className="font-mono text-xs text-neon-violet animate-pulse">LIVE UPDATE</span>
              </div>

              <div className="space-y-4">
                {LEADERBOARD.map((user, idx) => (
                  <motion.div 
                    key={idx}
                    whileHover={{ x: 10, backgroundColor: "rgba(138, 43, 226, 0.1)" }}
                    className="flex items-center justify-between p-3 border border-gray-800 rounded bg-gray-900/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <span className={`font-cyber text-xl ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-orange-700' : 'text-gray-600'}`}>
                        0{user.rank}
                      </span>
                      <div className="w-10 h-10 rounded bg-gray-800 flex items-center justify-center font-mono text-neon-cyan border border-cyan-500/30">
                        {user.avatar}
                      </div>
                      <span className="font-mono text-white">{user.user}</span>
                    </div>
                    <span className="font-mono text-neon-pink font-bold">{user.earnings}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

const CashoutSection = () => {
  return (
    <section className="py-24 relative z-10 bg-[#050505]">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h2 className="font-cyber text-4xl md:text-5xl text-white mb-6">
          EXTRACT <span className="text-neon-pink">FUNDS</span>
        </h2>
        <p className="font-mono text-gray-400 mb-12">
          Your earnings, your choice. Withdraw instantly via multiple secure channels. Minimum cashout starts at just $5.00.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Wallet className="w-8 h-8" />, name: "PayPal" },
            { icon: <Bitcoin className="w-8 h-8" />, name: "Crypto" },
            { icon: <Gift className="w-8 h-8" />, name: "Amazon" },
            { icon: <Gamepad2 className="w-8 h-8" />, name: "Steam" }
          ].map((method, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.05, borderColor: "#ff00ff" }}
              className="cyber-panel p-8 flex flex-col items-center justify-center gap-4 text-gray-400 hover:text-neon-pink cursor-pointer"
            >
              {method.icon}
              <span className="font-mono text-sm uppercase">{method.name}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const CTASection = () => {
  return (
    <section className="py-32 relative z-10 overflow-hidden">
      <div className="absolute inset-0 bg-neon-cyan/5 border-t border-b border-neon-cyan" />
      <div className="absolute top-0 left-0 w-full h-full cyber-grid opacity-20" />
      
      <div className="max-w-4xl mx-auto px-4 relative z-10 text-center space-y-8">
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Zap className="w-16 h-16 text-neon-cyan mx-auto drop-shadow-[0_0_15px_rgba(0,255,255,0.8)]" />
        </motion.div>
        
        <h2 className="font-cyber text-5xl md:text-7xl text-white">
          READY TO <span className="text-neon-cyan">JACK IN?</span>
        </h2>
        
        <p className="font-mono text-xl text-gray-400 max-w-2xl mx-auto">
          Join 40,000+ users already extracting value from the network. Sign up now and get a $1.00 starting bonus.
        </p>
        
        <div className="pt-8">
          <CyberButton variant="cyan" className="text-xl py-6 px-12">
            INITIALIZE_ACCOUNT
          </CyberButton>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-black py-12 border-t border-gray-900 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="w-6 h-6 text-neon-cyan" />
              <span className="font-cyber font-bold text-xl text-white tracking-wider">
                MASTER<span className="text-neon-pink">CASHU</span>
              </span>
            </div>
            <p className="font-mono text-sm text-gray-500 max-w-xs">
              The premier cyberpunk reward network. Monetize your digital existence.
            </p>
          </div>
          
          <div>
            <h4 className="font-cyber text-white mb-4">SYSTEM</h4>
            <ul className="space-y-2 font-mono text-sm text-gray-500">
              <li><a href="#" className="hover:text-neon-cyan">Offerwalls</a></li>
              <li><a href="#" className="hover:text-neon-cyan">Surveys</a></li>
              <li><a href="#" className="hover:text-neon-cyan">Leaderboard</a></li>
              <li><a href="#" className="hover:text-neon-cyan">Support</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-cyber text-white mb-4">LEGAL</h4>
            <ul className="space-y-2 font-mono text-sm text-gray-500">
              <li><a href="#" className="hover:text-neon-pink">Terms of Service</a></li>
              <li><a href="#" className="hover:text-neon-pink">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-neon-pink">Cookie Policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center font-mono text-xs text-gray-600">
          <p>© {new Date().getFullYear()} MASTERCASHU NETWORK. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-2 mt-4 md:mt-0">
            <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse" />
            SYSTEM OPERATIONAL
          </div>
        </div>
      </div>
    </footer>
  );
};

export function NeonCyber() {
  return (
    <div className="min-h-screen bg-cyber-dark text-white selection:bg-neon-pink selection:text-white scanlines">
      <style dangerouslySetInnerHTML={{ __html: customStyles }} />
      
      <Navbar />
      <Hero />
      <LiveMarquee />
      <FeaturesSection />
      <LeaderboardSection />
      <CashoutSection />
      <CTASection />
      <Footer />

      {/* Persistent corner decoration */}
      <div className="fixed bottom-4 left-4 font-mono text-[10px] text-cyan-900/50 z-50 pointer-events-none hidden sm:block">
        V 2.0.77 // REWARD_PROTOCOL_ACTIVE // SYS_OP_NORMAL
      </div>
      <div className="fixed top-4 right-4 w-16 h-16 border-t-2 border-r-2 border-pink-900/30 z-50 pointer-events-none hidden sm:block" />
      <div className="fixed bottom-4 left-4 w-16 h-16 border-b-2 border-l-2 border-cyan-900/30 z-50 pointer-events-none hidden sm:block" />
    </div>
  );
}
