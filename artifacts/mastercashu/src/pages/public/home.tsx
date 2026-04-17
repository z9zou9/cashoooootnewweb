import React, { useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowRight,
  Check,
  Star,
  Zap,
  Users,
  Menu,
  X,
  Trophy,
  Target,
} from "lucide-react";

const COLORS = {
  coral: "#FF5A5F",
  mint: "#00D1B2",
  yellow: "#FFD166",
  cobalt: "#118AB2",
  cream: "#FFFDF7",
  dark: "#1A1A1A",
};

const IMG = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

type BouncyProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

const BouncyButton = ({ children, className = "", style }: BouncyProps) => {
  return (
    <motion.span
      whileHover={{ scale: 1.05, rotate: -2 }}
      whileTap={{ scale: 0.95, rotate: 2 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      className={`inline-flex items-center justify-center rounded-full font-bold shadow-[0_6px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_4px_0_0_rgba(0,0,0,0.2)] hover:translate-y-[2px] active:shadow-[0_0px_0_0_rgba(0,0,0,0.2)] active:translate-y-[6px] transition-all select-none ${className}`}
      style={style}
    >
      {children}
    </motion.span>
  );
};

const Sticker = ({
  src,
  alt,
  className,
  delay = 0,
}: {
  src: string;
  alt: string;
  className?: string;
  delay?: number;
}) => {
  const settledRotation = React.useMemo(() => Math.random() * 20 - 10, []);
  const hoverRotation = React.useMemo(() => Math.random() * 30 - 15, []);
  return (
    <motion.div
      initial={{ scale: 0, rotate: -20 }}
      whileInView={{ scale: 1, rotate: settledRotation }}
      viewport={{ once: true, margin: "0px 0px 200px 0px" }}
      transition={{ type: "spring", stiffness: 200, damping: 15, delay }}
      whileHover={{ scale: 1.1, rotate: hoverRotation }}
      className={`absolute z-10 drop-shadow-2xl ${className ?? ""}`}
    >
      <div className="relative">
        <div className="absolute inset-0 bg-white rounded-full scale-110 -z-10 shadow-xl opacity-50 blur-md" />
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-contain filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.2)]"
        />
      </div>
    </motion.div>
  );
};

const FloatingElement = ({
  children,
  delay = 0,
  yOffset = 20,
  duration = 3,
}: {
  children: React.ReactNode;
  delay?: number;
  yOffset?: number;
  duration?: number;
}) => (
  <motion.div
    animate={{ y: [0, -yOffset, 0] }}
    transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
  >
    {children}
  </motion.div>
);

const Nav = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 p-4">
      <div className="max-w-7xl mx-auto bg-white/90 backdrop-blur-md rounded-full border-4 border-black px-6 py-4 flex items-center justify-between shadow-[8px_8px_0_0_rgba(0,0,0,1)]">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-[#FFD166] rounded-full border-2 border-black flex items-center justify-center font-black text-xl overflow-hidden relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute w-full h-full bg-[conic-gradient(from_0deg,transparent_0_340deg,white_360deg)] opacity-50"
            />
            M
          </div>
          <span className="text-2xl font-black tracking-tighter" style={{ color: COLORS.dark }}>
            MasterCashu
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 font-bold">
          <a href="#earn" className="hover:text-[#FF5A5F] hover:-translate-y-1 transition-transform">Earn</a>
          <a href="#rewards" className="hover:text-[#00D1B2] hover:-translate-y-1 transition-transform">Rewards</a>
          <Link href="/leaderboard" className="hover:text-[#118AB2] hover:-translate-y-1 transition-transform">
            Leaderboard
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated ? (
            <Link href="/dashboard">
              <BouncyButton className="px-6 py-2 bg-[#00D1B2] text-white border-2 border-black">
                Dashboard
              </BouncyButton>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <BouncyButton className="px-6 py-2 bg-white border-2 border-black text-black">
                  Log In
                </BouncyButton>
              </Link>
              <Link href="/register">
                <BouncyButton className="px-6 py-2 bg-[#FF5A5F] text-white border-2 border-black">
                  Start Earning
                </BouncyButton>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mastercashu-mobile-menu"
          className="md:hidden"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mastercashu-mobile-menu"
            role="menu"
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute top-24 left-4 right-4 bg-white border-4 border-black p-6 rounded-3xl shadow-[8px_8px_0_0_rgba(0,0,0,1)] flex flex-col gap-4 font-bold text-xl md:hidden"
          >
            <a
              href="#earn"
              onClick={() => setIsOpen(false)}
              className="p-4 bg-[#FFFDF7] rounded-xl border-2 border-black hover:bg-[#FFD166] transition-colors"
            >
              Earn
            </a>
            <a
              href="#rewards"
              onClick={() => setIsOpen(false)}
              className="p-4 bg-[#FFFDF7] rounded-xl border-2 border-black hover:bg-[#00D1B2] transition-colors"
            >
              Rewards
            </a>
            <Link
              href="/leaderboard"
              onClick={() => setIsOpen(false)}
              className="p-4 bg-[#FFFDF7] rounded-xl border-2 border-black hover:bg-[#118AB2] transition-colors"
            >
              Leaderboard
            </Link>
            {isAuthenticated ? (
              <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                <BouncyButton className="mt-4 p-4 bg-[#00D1B2] text-white border-2 border-black w-full text-center">
                  Open Dashboard
                </BouncyButton>
              </Link>
            ) : (
              <Link href="/register" onClick={() => setIsOpen(false)}>
                <BouncyButton className="mt-4 p-4 bg-[#FF5A5F] text-white border-2 border-black w-full text-center">
                  Start Earning Now
                </BouncyButton>
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -100]);
  const { isAuthenticated } = useAuth();

  return (
    <section className="relative min-h-[100dvh] pt-32 pb-20 overflow-hidden" style={{ backgroundColor: COLORS.cream }}>
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle at 2px 2px, black 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      <motion.div
        style={{ y: y1 }}
        className="absolute top-20 left-10 w-64 h-64 bg-[#00D1B2] rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-pulse"
      />
      <motion.div
        style={{ y: y2 }}
        className="absolute bottom-20 right-10 w-80 h-80 bg-[#FFD166] rounded-full mix-blend-multiply filter blur-3xl opacity-40"
      />

      <Sticker src={IMG("hero-coin.png")} alt="Coin" className="w-32 md:w-48 top-40 left-5 md:left-20" delay={0.2} />
      <Sticker src={IMG("trophy-3d.png")} alt="Trophy" className="w-40 md:w-56 bottom-20 right-5 md:right-20" delay={0.4} />

      <div className="max-w-7xl mx-auto px-4 relative z-20 h-full flex flex-col items-center justify-center text-center mt-12 md:mt-24">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="inline-block px-6 py-2 bg-[#FFD166] border-4 border-black rounded-full font-black text-xl mb-8 shadow-[4px_4px_0_0_rgba(0,0,0,1)] -rotate-2"
        >
          Level up your wallet!
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-6xl md:text-8xl lg:text-[120px] font-black tracking-tighter leading-[0.9] text-black drop-shadow-sm max-w-5xl"
        >
          EARN CASH
          <br />
          <span className="text-[#FF5A5F]" style={{ WebkitTextStroke: "3px black" }}>
            PLAYING
          </span>{" "}
          GAMES
        </motion.h1>

        <motion.p
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 text-xl md:text-2xl font-bold max-w-2xl text-gray-800"
        >
          Turn your free time into real money. Complete surveys, play games, and invite friends to start stacking coins today.
        </motion.p>

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 flex flex-col sm:flex-row gap-6 w-full max-w-md justify-center"
        >
          <Link href={isAuthenticated ? "/dashboard" : "/register"} className="w-full">
            <BouncyButton className="px-8 py-5 text-2xl bg-[#00D1B2] text-white border-4 border-black w-full flex items-center justify-center gap-3">
              <Zap fill="white" size={28} />
              {isAuthenticated ? "Open Dashboard" : "Play Now"}
            </BouncyButton>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-16 flex items-center gap-4 text-lg font-bold"
        >
          <div className="flex -space-x-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-gray-200 overflow-hidden">
                <img
                  src={`https://i.pravatar.cc/100?img=${i + 10}`}
                  alt="Player avatar"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
          <div className="flex flex-col items-start text-left leading-tight">
            <div className="flex text-[#FFD166]">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} fill="currentColor" size={20} />
              ))}
            </div>
            <span>Over 2M+ players earning</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Marquee = () => (
  <div className="bg-[#118AB2] py-6 border-y-4 border-black overflow-hidden relative flex">
    <motion.div
      animate={{ x: ["0%", "-50%"] }}
      transition={{ duration: 20, ease: "linear", repeat: Infinity }}
      className="flex whitespace-nowrap gap-8 items-center font-black text-4xl text-white tracking-widest"
    >
      {[...Array(2)].map((_, i) => (
        <React.Fragment key={i}>
          <span>REAL CASH</span>
          <Star fill="#FFD166" className="text-[#FFD166]" size={40} />
          <span>INSTANT PAYOUTS</span>
          <Zap fill="#00D1B2" className="text-[#00D1B2]" size={40} />
          <span>FUN TASKS</span>
          <Trophy fill="#FF5A5F" className="text-[#FF5A5F]" size={40} />
          <span>DAILY STREAKS</span>
          <Star fill="#FFD166" className="text-[#FFD166]" size={40} />
        </React.Fragment>
      ))}
    </motion.div>
  </div>
);

const Features = () => {
  const features = [
    {
      title: "Play Games",
      desc: "Discover new games and get paid per minute played or level reached.",
      color: "#FF5A5F",
      icon: <Target size={40} color="white" />,
      image: IMG("phone-mockup.png"),
    },
    {
      title: "Share Opinions",
      desc: "Fill out quick surveys from top brands and earn massive coin drops.",
      color: "#00D1B2",
      icon: <Target size={40} color="white" />,
      image: IMG("survey-3d.png"),
    },
    {
      title: "Invite Squad",
      desc: "Bring your friends and earn a percentage of everything they make forever.",
      color: "#FFD166",
      icon: <Users size={40} color="black" />,
      image: IMG("treasure-chest.png"),
      textColor: "black",
    },
  ];

  return (
    <section id="earn" className="py-32 px-4 relative bg-[#FFFDF7]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "0px 0px 200px 0px" }}
            className="text-5xl md:text-7xl font-black mb-6 uppercase tracking-tight"
          >
            How you <span className="text-[#FF5A5F]">stack up</span>
          </motion.h2>
          <p className="text-2xl font-bold text-gray-600 max-w-2xl mx-auto">
            Multiple ways to earn. Pick your favorite or do them all to maximize your payouts.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "0px 0px 200px 0px" }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.25), type: "spring", stiffness: 260, damping: 24 }}
              whileHover={{ y: -10, scale: 1.02 }}
              className="rounded-[40px] border-4 border-black p-8 relative overflow-hidden group shadow-[12px_12px_0_0_rgba(0,0,0,1)]"
              style={{ backgroundColor: feat.color, color: feat.textColor || "white" }}
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-700" />

              <div className="w-20 h-20 rounded-2xl border-4 border-black bg-black/10 backdrop-blur-sm flex items-center justify-center mb-8 rotate-3 group-hover:rotate-12 transition-transform">
                {feat.icon}
              </div>

              <h3 className="text-3xl font-black mb-4 uppercase">{feat.title}</h3>
              <p className="text-xl font-bold opacity-90 leading-snug">{feat.desc}</p>

              <div className="mt-12 h-48 relative flex items-center justify-center">
                <FloatingElement delay={i * 0.2}>
                  <img
                    src={feat.image}
                    alt={feat.title}
                    className="w-48 h-48 object-contain filter drop-shadow-2xl group-hover:scale-110 transition-transform duration-500"
                  />
                </FloatingElement>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Streaks = () => {
  const confetti = React.useMemo(
    () =>
      Array.from({ length: 20 }, () => ({
        left: `${Math.random() * 100}%`,
        x1: Math.random() * 100 - 50,
        x2: Math.random() * 100 - 50,
        duration: Math.random() * 10 + 10,
        delay: Math.random() * 10,
      })),
    [],
  );

  return (
    <section className="py-24 px-4 bg-[#FFD166] border-y-4 border-black relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        {confetti.map((c, i) => (
          <motion.div
            key={i}
            animate={{ y: ["-10vh", "110vh"], x: [c.x1, c.x2], rotate: [0, 360] }}
            transition={{ duration: c.duration, repeat: Infinity, ease: "linear", delay: c.delay }}
            className="absolute top-0 w-6 h-6 rounded-sm bg-white/40 border-2 border-black/10"
            style={{ left: c.left }}
          />
        ))}
      </div>

      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16 relative z-10">
        <motion.div
          initial={{ x: -24, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px 200px 0px" }}
          className="flex-1 relative"
        >
          <div className="w-full aspect-square bg-white rounded-[50px] border-4 border-black shadow-[16px_16px_0_0_rgba(0,0,0,1)] p-12 flex flex-col items-center justify-center text-center">
            <h3 className="text-4xl font-black mb-2 text-gray-400">CURRENT STREAK</h3>
            <div className="flex items-center justify-center gap-4 text-8xl font-black text-[#FF5A5F]">
              <Zap fill="currentColor" size={80} className="animate-pulse" />
              <span>14</span>
            </div>
            <p className="text-2xl font-bold mt-4">DAYS</p>

            <div className="flex gap-2 mt-12 w-full">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                <div
                  key={day}
                  className={`flex-1 aspect-square rounded-xl border-4 border-black flex items-center justify-center ${
                    day <= 5 ? "bg-[#00D1B2] text-white" : "bg-gray-100"
                  }`}
                >
                  {day <= 5 ? (
                    <Check size={24} strokeWidth={4} />
                  ) : (
                    <span className="font-bold opacity-30">{day}</span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-6 font-bold text-gray-500">2 more days until 2x multiplier!</p>
          </div>

          <Sticker src={IMG("hero-coin.png")} alt="Coin" className="w-32 -bottom-10 -right-10" delay={0.3} />
        </motion.div>

        <div className="flex-1">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "0px 0px 200px 0px" }}
          >
            <div className="inline-block px-4 py-1 bg-black text-white font-black rounded-full mb-6 rotate-2">
              DAILY REWARDS
            </div>
            <h2 className="text-5xl md:text-7xl font-black mb-8 leading-none tracking-tight">
              KEEP COMING BACK FOR{" "}
              <span className="text-white drop-shadow-[2px_2px_0_black]">MORE</span>
            </h2>
            <p className="text-2xl font-bold mb-10 text-gray-800">
              Log in every day to keep your streak alive. The longer the streak, the bigger the daily coin drops and payout multipliers.
            </p>

            <ul className="space-y-6 text-xl font-bold">
              <li className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl border-2 border-black">
                <div className="w-12 h-12 bg-[#FF5A5F] rounded-full border-2 border-black flex items-center justify-center">
                  <Zap color="white" fill="white" size={20} />
                </div>
                Daily free spins on the Mega Wheel
              </li>
              <li className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl border-2 border-black">
                <div className="w-12 h-12 bg-[#00D1B2] rounded-full border-2 border-black flex items-center justify-center">
                  <Target color="white" size={24} />
                </div>
                Unlock exclusive high-paying tasks
              </li>
              <li className="flex items-center gap-4 bg-white/50 p-4 rounded-2xl border-2 border-black">
                <div className="w-12 h-12 bg-[#118AB2] rounded-full border-2 border-black flex items-center justify-center">
                  <Trophy color="white" size={20} />
                </div>
                Climb the global leaderboard faster
              </li>
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const WithdrawalOptions = () => {
  const options = [
    { name: "PayPal", color: "#003087", icon: "P" },
    { name: "Amazon", color: "#FF9900", icon: "A" },
    { name: "Crypto", color: "#F7931A", icon: "₿" },
    { name: "Visa", color: "#1A1F71", icon: "V" },
  ];

  return (
    <section id="rewards" className="py-32 px-4 bg-[#118AB2] text-white">
      <div className="max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px 200px 0px" }}
        >
          <h2 className="text-5xl md:text-8xl font-black mb-8 tracking-tighter drop-shadow-[4px_4px_0_black]">
            CASH OUT <br />IN SECONDS
          </h2>
          <p className="text-2xl font-bold max-w-3xl mx-auto mb-16 text-blue-100">
            No ridiculous minimums. No holding periods. Earn your coins and withdraw instantly to your favorite platforms.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {options.map((opt, i) => (
            <motion.div
              key={opt.name}
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "0px 0px 200px 0px" }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.25), type: "spring", stiffness: 260, damping: 24 }}
              whileHover={{ scale: 1.05, rotate: i % 2 === 0 ? 2 : -2 }}
              className="bg-white text-black p-8 rounded-[30px] border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-4 cursor-pointer"
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-4xl font-black border-4 border-black"
                style={{ backgroundColor: opt.color, color: "white" }}
              >
                {opt.icon}
              </div>
              <span className="text-2xl font-black uppercase">{opt.name}</span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px 200px 0px" }}
          className="mt-20"
        >
          <Link href="/register">
            <BouncyButton className="px-12 py-6 text-3xl bg-[#FFD166] text-black border-4 border-black">
              Start Cashing Out
            </BouncyButton>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

const LeaderboardSection = () => {
  const users = [
    { rank: 1, name: "CryptoKing99", earnings: "$4,250", avatar: 12, color: "#FFD166" },
    { rank: 2, name: "SurveyMaster", earnings: "$3,820", avatar: 15, color: "#e2e8f0" },
    { rank: 3, name: "GamerGirl_x", earnings: "$3,100", avatar: 22, color: "#d97706" },
    { rank: 4, name: "HustleHard", earnings: "$2,950", avatar: 33, color: "transparent" },
    { rank: 5, name: "TaskNinja", earnings: "$2,400", avatar: 44, color: "transparent" },
  ];

  return (
    <section id="leaderboard" className="py-32 px-4 bg-[#FFFDF7] relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-full h-[500px] bg-[#00D1B2]/10 blur-[100px] -translate-y-1/2 rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <motion.div
            initial={{ rotate: -10, scale: 0 }}
            whileInView={{ rotate: 0, scale: 1 }}
            viewport={{ once: true, margin: "0px 0px 200px 0px" }}
            className="inline-block"
          >
            <Trophy size={80} color="#FFD166" fill="#FFD166" className="drop-shadow-[4px_4px_0_black] mb-6" />
          </motion.div>
          <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tight">
            Wall of <span className="text-[#00D1B2]">Fame</span>
          </h2>
        </div>

        <div className="bg-white border-4 border-black rounded-[40px] shadow-[16px_16px_0_0_rgba(0,0,0,1)] overflow-hidden">
          <div className="flex text-xl font-bold bg-gray-100 p-6 border-b-4 border-black">
            <div className="w-20 text-center">RANK</div>
            <div className="flex-1">PLAYER</div>
            <div className="text-right">EARNINGS</div>
          </div>

          <div className="p-4 flex flex-col gap-4">
            {users.map((user, i) => (
              <motion.div
                key={i}
                initial={{ x: -20, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                viewport={{ once: true, margin: "0px 0px 200px 0px" }}
                transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.25), type: "spring", stiffness: 260, damping: 24 }}
                whileHover={{ scale: 1.02, backgroundColor: "#f8fafc" }}
                className="flex items-center p-4 rounded-2xl border-2 border-black transition-colors cursor-default"
                style={{ backgroundColor: i < 3 ? "white" : "transparent" }}
              >
                <div className="w-20 flex justify-center">
                  <div
                    className="w-12 h-12 rounded-full border-2 border-black flex items-center justify-center font-black text-xl"
                    style={{ backgroundColor: user.color }}
                  >
                    {user.rank}
                  </div>
                </div>
                <div className="flex-1 flex items-center gap-4">
                  <img
                    src={`https://i.pravatar.cc/100?img=${user.avatar}`}
                    alt={user.name}
                    className="w-14 h-14 rounded-full border-2 border-black bg-gray-200"
                  />
                  <span className="text-2xl font-bold">{user.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-[#FF5A5F]">{user.earnings}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="text-center mt-12">
          <Link href="/leaderboard">
            <BouncyButton className="px-10 py-5 text-2xl bg-black text-white border-4 border-black">
              See Full Leaderboard <ArrowRight className="inline ml-2" />
            </BouncyButton>
          </Link>
        </div>
      </div>
    </section>
  );
};

const CTA = () => {
  const { isAuthenticated } = useAuth();
  return (
    <section className="py-32 px-4 relative overflow-hidden bg-[#FF5A5F] border-y-4 border-black">
      <div className="absolute inset-0 z-0">
        <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="max-w-5xl mx-auto text-center relative z-10 bg-white border-4 border-black rounded-[50px] p-12 md:p-24 shadow-[20px_20px_0_0_rgba(0,0,0,1)]">
        <Sticker src={IMG("hero-coin.png")} alt="Coin" className="w-40 -top-20 -left-10" delay={0.2} />
        <Sticker src={IMG("treasure-chest.png")} alt="Chest" className="w-48 -bottom-20 -right-10" delay={0.4} />

        <motion.h2
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px 200px 0px" }}
          className="text-5xl md:text-8xl font-black mb-8 leading-none tracking-tighter"
        >
          READY TO PLAY <br />AND <span className="text-[#00D1B2]">EARN?</span>
        </motion.h2>
        <p className="text-2xl font-bold text-gray-600 mb-12 max-w-2xl mx-auto">
          Join millions of players who are already turning their gaming skills into real cash rewards.
        </p>

        <Link href={isAuthenticated ? "/dashboard" : "/register"}>
          <BouncyButton className="px-12 py-6 text-3xl bg-[#00D1B2] text-white border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] hover:shadow-[4px_4px_0_0_rgba(0,0,0,1)] active:shadow-none transition-all">
            {isAuthenticated ? "Open Dashboard" : "Create Free Account"}
          </BouncyButton>
        </Link>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="bg-black text-white pt-20 pb-10 px-4">
    <div className="max-w-7xl mx-auto">
      <div className="grid md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-[#FFD166] rounded-full border-2 border-white flex items-center justify-center font-black text-2xl text-black">
              M
            </div>
            <span className="text-3xl font-black tracking-tighter">MasterCashu</span>
          </div>
          <p className="text-gray-400 font-bold max-w-sm text-lg">
            The most fun way to earn real money online. Play, share, and get paid.
          </p>
        </div>

        <div>
          <h4 className="text-xl font-black mb-6 text-[#00D1B2]">PLATFORM</h4>
          <ul className="space-y-4 font-bold text-gray-400">
            <li><a href="#earn" className="hover:text-white transition-colors">Games</a></li>
            <li><a href="#earn" className="hover:text-white transition-colors">Surveys</a></li>
            <li><Link href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link></li>
            <li><a href="#rewards" className="hover:text-white transition-colors">Rewards</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xl font-black mb-6 text-[#FF5A5F]">ACCOUNT</h4>
          <ul className="space-y-4 font-bold text-gray-400">
            <li><Link href="/login" className="hover:text-white transition-colors">Log In</Link></li>
            <li><Link href="/register" className="hover:text-white transition-colors">Sign Up</Link></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t-2 border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between font-bold text-gray-500">
        <p>© {new Date().getFullYear()} MasterCashu. All rights reserved.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a href="#" className="hover:text-white transition-colors">Twitter</a>
          <a href="#" className="hover:text-white transition-colors">Instagram</a>
          <a href="#" className="hover:text-white transition-colors">Discord</a>
        </div>
      </div>
    </div>
  </footer>
);

export default function Home() {
  return (
    <div
      className="text-black selection:bg-[#FFD166] selection:text-black overflow-x-hidden w-full min-h-screen"
      style={{ fontFamily: "'Outfit', sans-serif" }}
    >
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Features />
        <Streaks />
        <WithdrawalOptions />
        <LeaderboardSection />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
