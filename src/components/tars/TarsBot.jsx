import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * TARS-style monolith: four articulated slabs with a display window.
 * state: "idle" | "hover" | "thinking" | "speaking"
 *  - thinking: the slabs unfold and "walk" (outer pair and inner pair swing in turn)
 *  - speaking: the display shows a live signal
 */
const SIZES = {
  sm: { w: 26, h: 34, gap: 1.5, radius: 2 },
  md: { w: 40, h: 54, gap: 2, radius: 3 },
  lg: { w: 54, h: 74, gap: 2.5, radius: 4 },
};

const gait = { duration: 1.15, repeat: Infinity, ease: "easeInOut" };

function outerAnim(state, side, reduced) {
  if (reduced) return { rotate: 0, y: 0 };
  if (state === "hover") return { rotate: side * 7, y: 0, transition: { type: "spring", stiffness: 260, damping: 16 } };
  if (state === "thinking") return { rotate: [0, side * 11, 0, -side * 4, 0], y: [0, -1, 0, 1, 0], transition: gait };
  return { rotate: 0, y: 0, transition: { type: "spring", stiffness: 200, damping: 18 } };
}

function innerAnim(state, reduced) {
  if (reduced) return { y: 0, rotate: 0 };
  if (state === "thinking")
    return { y: [0, 2, -3, 0], rotate: [0, -2.5, 2.5, 0], transition: { ...gait, delay: 0.29 } };
  if (state === "speaking") return { y: [0, -1.5, 0], transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" } };
  if (state === "hover") return { y: -2, transition: { type: "spring", stiffness: 260, damping: 16 } };
  return { y: [0, -1, 0], rotate: 0, transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" } };
}

function Slab({ width, height, radius, className }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border border-slate-400/60 bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400 shadow-[inset_1px_0_0_rgba(255,255,255,0.7),inset_-1px_0_0_rgba(15,23,42,0.15)] dark:border-slate-500/50 dark:from-slate-500 dark:via-slate-600 dark:to-slate-800 dark:shadow-[inset_1px_0_0_rgba(255,255,255,0.12)]",
        className,
      )}
      style={{ width, height, borderRadius: radius }}
    >
      {/* brushed-metal grooves */}
      <div className="absolute inset-x-0 top-[22%] h-px bg-slate-500/25 dark:bg-black/30" />
      <div className="absolute inset-x-0 top-[78%] h-px bg-slate-500/25 dark:bg-black/30" />
    </div>
  );
}

export default function TarsBot({ size = "md", state = "idle", showLogo = false, className }) {
  const reduced = useReducedMotion();
  const { w, h, gap, radius } = SIZES[size] ?? SIZES.md;
  const slabW = (w - gap * 3) / 4;
  const active = state === "thinking" || state === "speaking";

  return (
    <div className={cn("relative shrink-0", className)} style={{ width: w, height: h }} aria-hidden="true">
      {/* outer slabs pivot from the top, like TARS shifting its weight */}
      <motion.div
        className="absolute left-0 top-0"
        style={{ transformOrigin: "50% 8%" }}
        animate={outerAnim(state, -1, reduced)}
      >
        <Slab width={slabW} height={h} radius={radius} />
      </motion.div>
      <motion.div
        className="absolute right-0 top-0"
        style={{ transformOrigin: "50% 8%" }}
        animate={outerAnim(state, 1, reduced)}
      >
        <Slab width={slabW} height={h} radius={radius} />
      </motion.div>

      {/* inner pair carries the display */}
      <motion.div
        className="absolute top-0 flex"
        style={{ left: slabW + gap, gap, transformOrigin: "50% 8%" }}
        animate={innerAnim(state, reduced)}
      >
        <Slab width={slabW} height={h} radius={radius} />
        <Slab width={slabW} height={h} radius={radius} />

        <div
          className={cn(
            "absolute left-1/2 -translate-x-1/2 overflow-hidden border bg-slate-950 transition-[box-shadow,border-color] duration-500",
            active
              ? "border-cyan-400/80 shadow-[0_0_10px_rgba(34,211,238,0.55)]"
              : "border-slate-500/70 shadow-[0_0_6px_rgba(34,211,238,0.2)]",
          )}
          style={{
            top: h * 0.12,
            width: slabW * 2 + gap - 2,
            height: showLogo ? slabW * 2 + gap - 2 : h * 0.16,
            borderRadius: Math.max(1, radius - 1),
          }}
        >
          {showLogo ? (
            <img
              src="/Logo.webp"
              alt=""
              draggable="false"
              className={cn(
                "h-full w-full scale-110 object-cover transition-[filter] duration-500",
                active ? "brightness-110 saturate-150" : "brightness-95",
              )}
            />
          ) : (
            <div className="flex h-full items-center justify-center gap-[1.5px] px-[2px]">
              {[0, 1, 2, 3].map((i) => (
                <motion.span
                  key={i}
                  className="w-[2px] rounded-full bg-cyan-300"
                  animate={
                    active && !reduced
                      ? { height: ["30%", "90%", "45%", "75%", "30%"], opacity: 1 }
                      : { height: "35%", opacity: 0.7 }
                  }
                  transition={{ duration: 0.8, repeat: active ? Infinity : 0, delay: i * 0.12, ease: "easeInOut" }}
                />
              ))}
            </div>
          )}
          {/* scan line */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-cyan-300/35 to-transparent"
            animate={reduced ? { opacity: 0 } : { top: ["-35%", "105%"] }}
            transition={{ duration: active ? 0.9 : 2.8, repeat: Infinity, ease: "linear", repeatDelay: active ? 0 : 1.6 }}
          />
        </div>
      </motion.div>
    </div>
  );
}
