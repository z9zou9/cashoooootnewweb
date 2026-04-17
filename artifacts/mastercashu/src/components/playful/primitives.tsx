import { forwardRef } from "react";
import { motion, type HTMLMotionProps, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

export const POP_COLORS = {
  coral: "#FF5A5F",
  mint: "#00D1B2",
  yellow: "#FFD166",
  cobalt: "#118AB2",
  cream: "#FFFDF7",
  ink: "#1A1A1A",
} as const;

export type PopColor = "coral" | "mint" | "yellow" | "cobalt" | "cream" | "white" | "ink";

const bgClass: Record<PopColor, string> = {
  coral: "bg-[#FF5A5F]",
  mint: "bg-[#00D1B2]",
  yellow: "bg-[#FFD166]",
  cobalt: "bg-[#118AB2]",
  cream: "bg-[#FFFDF7]",
  white: "bg-white",
  ink: "bg-[#1A1A1A]",
};

const textClass: Record<PopColor, string> = {
  coral: "text-[#FF5A5F]",
  mint: "text-[#00D1B2]",
  yellow: "text-[#FFD166]",
  cobalt: "text-[#118AB2]",
  cream: "text-[#FFFDF7]",
  white: "text-white",
  ink: "text-[#1A1A1A]",
};

export const popBg = (c: PopColor) => bgClass[c];
export const popText = (c: PopColor) => textClass[c];

type PanelProps = HTMLMotionProps<"div"> & {
  color?: PopColor;
  shadow?: 4 | 6 | 8 | 10 | 12;
  rounded?: "xl" | "2xl" | "3xl" | "full";
  border?: 2 | 3 | 4;
};

const shadowClass = {
  4: "shadow-[4px_4px_0_0_rgba(0,0,0,1)]",
  6: "shadow-[6px_6px_0_0_rgba(0,0,0,1)]",
  8: "shadow-[8px_8px_0_0_rgba(0,0,0,1)]",
  10: "shadow-[10px_10px_0_0_rgba(0,0,0,1)]",
  12: "shadow-[12px_12px_0_0_rgba(0,0,0,1)]",
} as const;

const borderClass = {
  2: "border-2",
  3: "border-[3px]",
  4: "border-4",
} as const;

const roundedClass = {
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  "3xl": "rounded-3xl",
  full: "rounded-full",
} as const;

export const PopPanel = forwardRef<HTMLDivElement, PanelProps>(
  ({ color = "white", shadow = 6, rounded = "2xl", border = 4, className, children, ...props }, ref) => (
    <motion.div
      ref={ref}
      className={cn(
        bgClass[color],
        borderClass[border],
        "border-black",
        roundedClass[rounded],
        shadowClass[shadow],
        textClass[color === "ink" || color === "coral" || color === "cobalt" ? "white" : "ink"],
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  ),
);
PopPanel.displayName = "PopPanel";

type ButtonProps = Omit<HTMLMotionProps<"button">, "color"> & {
  color?: PopColor;
  shadow?: 4 | 6 | 8;
  rounded?: "xl" | "2xl" | "full";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
};

const sizeClass = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-base",
  lg: "px-8 py-4 text-lg",
} as const;

export const PopButton = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      color = "coral",
      shadow = 6,
      rounded = "full",
      size = "md",
      fullWidth = false,
      className,
      children,
      disabled,
      ...props
    },
    ref,
  ) => (
    <motion.button
      ref={ref}
      whileHover={disabled ? undefined : { y: -2, x: -2, transition: { type: "spring", stiffness: 400, damping: 17 } }}
      whileTap={disabled ? undefined : { y: 4, x: 4, boxShadow: "2px 2px 0 0 rgba(0,0,0,1)" }}
      className={cn(
        bgClass[color],
        textClass[color === "yellow" || color === "mint" || color === "cream" || color === "white" ? "ink" : "white"],
        "border-4 border-black font-bold uppercase tracking-wide",
        roundedClass[rounded],
        shadowClass[shadow],
        sizeClass[size],
        fullWidth && "w-full",
        disabled && "opacity-60 cursor-not-allowed",
        "inline-flex items-center justify-center gap-2",
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </motion.button>
  ),
);
PopButton.displayName = "PopButton";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  popColor?: PopColor;
};

export const PopInput = forwardRef<HTMLInputElement, InputProps>(
  ({ className, popColor = "white", ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        bgClass[popColor],
        "w-full border-4 border-black rounded-xl px-4 py-3 text-[#1A1A1A] font-semibold",
        "shadow-[4px_4px_0_0_rgba(0,0,0,1)] placeholder:text-black/40",
        "focus:outline-none focus:ring-0 focus:translate-x-[-2px] focus:translate-y-[-2px] focus:shadow-[6px_6px_0_0_rgba(0,0,0,1)]",
        "transition-all duration-150",
        className,
      )}
      {...props}
    />
  ),
);
PopInput.displayName = "PopInput";

export const PopBadge = ({
  color = "yellow",
  rotate = 0,
  className,
  children,
}: {
  color?: PopColor;
  rotate?: number;
  className?: string;
  children: React.ReactNode;
}) => (
  <span
    className={cn(
      bgClass[color],
      textClass[color === "yellow" || color === "mint" || color === "cream" || color === "white" ? "ink" : "white"],
      "inline-flex items-center gap-1 border-[3px] border-black px-3 py-1 rounded-full font-bold text-xs uppercase tracking-wide",
      "shadow-[3px_3px_0_0_rgba(0,0,0,1)]",
      className,
    )}
    style={{ transform: `rotate(${rotate}deg)` }}
  >
    {children}
  </span>
);

export const PopHeading = ({
  children,
  accent,
  className,
}: {
  children: React.ReactNode;
  accent?: string;
  className?: string;
}) => (
  <h1 className={cn("font-black uppercase tracking-tight text-[#1A1A1A]", className)}>
    {children}
    {accent && (
      <span className="ml-3 text-[#FF5A5F]" style={{ WebkitTextStroke: "2px #1A1A1A" }}>
        {accent}
      </span>
    )}
  </h1>
);

export const popContainerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

export const popItemVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 20 },
  },
};

export const PopBackground = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-[#FFFDF7] relative overflow-hidden font-[Outfit,sans-serif] text-[#1A1A1A]">
    <div
      className="absolute inset-0 opacity-[0.04] pointer-events-none"
      style={{
        backgroundImage: "radial-gradient(#1A1A1A 1.5px, transparent 1.5px)",
        backgroundSize: "24px 24px",
      }}
    />
    <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#00D1B2]/30 blur-3xl pointer-events-none" />
    <div className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-[#FFD166]/40 blur-3xl pointer-events-none" />
    <div className="absolute bottom-0 left-1/3 w-96 h-96 rounded-full bg-[#FF5A5F]/20 blur-3xl pointer-events-none" />
    <div className="relative z-10">{children}</div>
  </div>
);

export const PopStatTile = ({
  label,
  value,
  sublabel,
  icon,
  color = "yellow",
  rotate = 0,
}: {
  label: string;
  value: React.ReactNode;
  sublabel?: React.ReactNode;
  icon?: React.ReactNode;
  color?: PopColor;
  rotate?: number;
}) => (
  <motion.div
    whileHover={{ y: -4, rotate: 0 }}
    style={{ transform: `rotate(${rotate}deg)` }}
    className={cn(
      bgClass[color],
      "border-4 border-black rounded-2xl p-6 shadow-[8px_8px_0_0_rgba(0,0,0,1)]",
      textClass[color === "yellow" || color === "mint" || color === "cream" || color === "white" ? "ink" : "white"],
    )}
  >
    <div className="flex items-start justify-between gap-4 mb-3">
      <p className="text-sm font-black uppercase tracking-wider opacity-80">{label}</p>
      {icon && (
        <div className="w-10 h-10 bg-white border-[3px] border-black rounded-xl flex items-center justify-center text-[#1A1A1A] shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
          {icon}
        </div>
      )}
    </div>
    <div className="text-4xl font-black leading-none">{value}</div>
    {sublabel && <p className="mt-2 text-sm font-semibold opacity-90">{sublabel}</p>}
  </motion.div>
);
