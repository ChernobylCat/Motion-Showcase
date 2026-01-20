"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, Terminal } from "lucide-react";
import clsx from "clsx";

// --- Configuration ---
const COLORS = {
  black: "#050505",
  offWhite: "#F2F0E9",
  acidGreen: "#CCFF00",
};

// --- Components ---

// 1. Noise Overlay
const NoiseOverlay = () => (
  <div className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.03] mix-blend-overlay">
    <div
      className="absolute inset-0 h-full w-full"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        backgroundRepeat: "repeat",
      }}
    />
  </div>
);

// 2. Custom Cursor
const CustomCursor = () => {
  const cursorRef = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const updateMousePosition = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    // Add hover listeners to interactive elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' || target.tagName === 'BUTTON' || target.tagName === 'INPUT' || target.closest('[data-hoverable="true"]')) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener("mousemove", updateMousePosition);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", updateMousePosition);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  return (
    <motion.div
      ref={cursorRef}
      className={clsx(
        "pointer-events-none fixed left-0 top-0 z-[100] grid place-items-center rounded-full mix-blend-difference",
        isHovering ? "h-12 w-12 bg-white" : "h-3 w-3 bg-[#CCFF00]"
      )}
      animate={{
        x: mousePosition.x - (isHovering ? 24 : 6),
        y: mousePosition.y - (isHovering ? 24 : 6),
      }}
      transition={{
        type: "spring",
        stiffness: 150,
        damping: 15,
        mass: 0.1,
      }}
    />
  );
};

// 3. Typography Components
const HeroText = ({ children, className, delay = 0 }: { children: string; className?: string; delay?: number }) => {
  return (
    <div className={clsx("overflow-hidden flex flex-wrap", className)}>
      {children.split("").map((char, i) => (
        <motion.span
          key={i}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          transition={{
            duration: 0.8,
            ease: [0.33, 1, 0.68, 1], // Cubic bezier for "heavy" feel
            delay: delay + i * 0.03,
          }}
          className="inline-block"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </div>
  );
};

const InteractiveWord = ({ word, delay = 0 }: { word: string; delay?: number }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="inline-block cursor-pointer select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-hoverable="true"
    >
      <div className="flex overflow-hidden">
        {word.split("").map((char, i) => (
          <motion.span
            key={i}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{
              duration: 0.8,
              ease: [0.33, 1, 0.68, 1],
              delay: delay + i * 0.03,
            }}
            className={clsx(
              "transition-colors duration-300 inline-block",
              isHovered ? "text-[#CCFF00]" : "text-[#F2F0E9]"
            )}
          >
            {char}
          </motion.span>
        ))}
      </div>
    </div>
  );
};

// 4. Access Form
const AccessForm = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setTimeout(() => setStatus("success"), 500);
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-mono text-sm text-[#CCFF00] flex items-center gap-2 mt-8"
      >
        <Terminal size={16} />
        <span>&gt; ACCESS REQUESTED. STAND BY.</span>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-12 w-full max-w-md relative group">
      <div className="relative flex items-center">
        <input
          type="email"
          placeholder="ENTER PROTOCOL ID (EMAIL)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={clsx(
            "w-full bg-transparent border-b border-[#333] py-4 text-lg font-mono outline-none transition-colors duration-300 placeholder:text-[#333]",
            email.length > 0 ? "border-[#CCFF00] text-[#CCFF00]" : "text-[#F2F0E9] focus:border-[#F2F0E9]"
          )}
          data-hoverable="true"
        />
        <button
          type="submit"
          className="absolute right-0 top-1/2 -translate-y-1/2 p-2 hover:text-[#CCFF00] transition-colors"
          data-hoverable="true"
        >
          <ArrowRight size={20} />
        </button>
      </div>
    </form>
  );
};

// 5. Marquee
const FooterMarquee = () => {
  return (
    <div className="fixed bottom-0 left-0 w-full overflow-hidden bg-[#050505] py-2 z-10 border-t border-[#111]">
      <motion.div
        className="flex whitespace-nowrap font-mono text-xs text-[#F2F0E9] opacity-20"
        animate={{ x: [0, -1000] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 20,
        }}
      >
        {[...Array(10)].map((_, i) => (
          <span key={i} className="mx-4">
            HARNASURAYA SYSTEM — BUILT WITH RUST — GO CONCURRENCY — DECENTRALIZED INFRASTRUCTURE —
          </span>
        ))}
      </motion.div>
    </div>
  );
};

// --- Main Page ---
export default function Home() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  return (
    <div className="min-h-screen bg-[#050505] text-[#F2F0E9] selection:bg-[#CCFF00] selection:text-[#050505] overflow-x-hidden">
      <CustomCursor />
      <NoiseOverlay />

      <main className="relative z-10 px-6 py-12 md:px-12 md:py-24 min-h-screen flex flex-col justify-between">
        {/* Header / Nav Area */}
        <header className="flex justify-between items-start font-mono text-xs opacity-50 tracking-widest">
          <div>
            <span className="block">HARNASURAYA®</span>
            <span className="block">EST. 2026</span>
          </div>
          <div className="text-right">
            <span className="block">SYSTEM STATUS: NOMINAL</span>
            <span className="block text-[#CCFF00]">● ONLINE</span>
          </div>
        </header>

        {/* Hero Section */}
        <div className="flex-1 flex flex-col justify-center my-20">
          <div className="relative">
            {/* Small Subtext */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1, duration: 1 }}
              className="absolute -top-12 left-1 md:-left-12 md:top-2 max-w-[200px] font-mono text-xs leading-relaxed text-[#666] md:-rotate-90 md:origin-bottom-right"
            >
              Re-engineering the infrastructure of education. No bloat. Pure performance.
            </motion.div>

            {/* Massive Heading */}
            <div className="font-extrabold uppercase leading-[0.85] tracking-tighter mix-blend-difference">
              <HeroText className="text-[12vw] md:text-[13vw]" delay={0.2}>
                THE SILENT
              </HeroText>

              <div className="flex overflow-hidden text-[12vw] md:text-[13vw]">
                <InteractiveWord word="REVOLUTION" delay={0.5} />
              </div>
            </div>
          </div>

          <AccessForm />
        </div>
      </main>

      <FooterMarquee />
    </div>
  );
}
