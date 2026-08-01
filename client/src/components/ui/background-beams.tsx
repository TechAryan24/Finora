"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const BackgroundBeams = ({ className }: { className?: string }) => {
  // Concentric & Elliptical Orbit Rings
  const orbits = [
    { cx: 600, cy: 350, rx: 220, ry: 150, rotate: -15, dash: 50, gap: 600, duration: 16, reverse: false },
    { cx: 600, cy: 350, rx: 360, ry: 240, rotate: 20, dash: 70, gap: 800, duration: 20, reverse: true },
    { cx: 600, cy: 350, rx: 520, ry: 340, rotate: -10, dash: 60, gap: 1000, duration: 24, reverse: false },
    { cx: 600, cy: 350, rx: 700, ry: 450, rotate: 30, dash: 90, gap: 1200, duration: 28, reverse: true },
    { cx: 600, cy: 350, rx: 880, ry: 560, rotate: -25, dash: 80, gap: 1400, duration: 32, reverse: false },
    { cx: 600, cy: 350, rx: 1060, ry: 680, rotate: 15, dash: 100, gap: 1600, duration: 36, reverse: true },
    { cx: 600, cy: 350, rx: 1240, ry: 800, rotate: -5, dash: 90, gap: 1800, duration: 40, reverse: false },
  ];

  return (
    <div
      className={cn(
        "absolute inset-0 w-full h-full pointer-events-none overflow-hidden flex items-center justify-center z-0",
        className
      )}
    >
      {/* Central Soft Radial Light Aura */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-b from-indigo-500/15 via-purple-500/10 to-transparent dark:from-indigo-600/25 dark:via-purple-900/15 dark:to-transparent rounded-full blur-[140px] pointer-events-none" />

      {/* SVG Container for Circular Flow Beams */}
      <svg
        className="absolute w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1200 800"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          {/* Subtle Beam Streak Gradients */}
          <linearGradient id="circular-beam-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0" />
            <stop offset="50%" stopColor="#6366F1" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="circular-beam-2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0284C7" stopOpacity="0" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="circular-beam-3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
            <stop offset="50%" stopColor="#EC4899" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* 1. Base Static Concentric & Elliptical Orbit Rings */}
        <g strokeWidth="0.75" className="stroke-indigo-300/30 dark:stroke-slate-800/40">
          {orbits.map((orbit, idx) => (
            <ellipse
              key={`orbit-ring-${idx}`}
              cx={orbit.cx}
              cy={orbit.cy}
              rx={orbit.rx}
              ry={orbit.ry}
              transform={`rotate(${orbit.rotate} ${orbit.cx} ${orbit.cy})`}
            />
          ))}
        </g>

        {/* 2. Tiny Animated Traveling Beams in Circular Flow */}
        <g strokeWidth="1.3" strokeLinecap="round">
          {orbits.map((orbit, idx) => {
            const gradientId = `url(#circular-beam-${(idx % 3) + 1})`;
            const targetOffset = orbit.reverse ? orbit.gap * 2 : -orbit.gap * 2;

            return (
              <motion.ellipse
                key={`orbit-beam-${idx}`}
                cx={orbit.cx}
                cy={orbit.cy}
                rx={orbit.rx}
                ry={orbit.ry}
                stroke={gradientId}
                strokeDasharray={`${orbit.dash} ${orbit.gap}`}
                transform={`rotate(${orbit.rotate} ${orbit.cx} ${orbit.cy})`}
                initial={{ strokeDashoffset: 0 }}
                animate={{ strokeDashoffset: targetOffset }}
                transition={{
                  duration: orbit.duration,
                  repeat: Infinity,
                  ease: "linear",
                  delay: (idx * 0.8) % 4,
                }}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
};
