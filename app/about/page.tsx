"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";

const FULL_TEXT = "THANK YOU!";
const LETTER_COLORS = [
  "text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.9)]",
  "text-fuchsia-400 drop-shadow-[0_0_12px_rgba(232,121,249,0.9)]",
  "text-yellow-300 drop-shadow-[0_0_12px_rgba(253,224,71,0.9)]",
  "text-emerald-300 drop-shadow-[0_0_12px_rgba(110,231,183,0.9)]",
  "text-pink-400 drop-shadow-[0_0_12px_rgba(244,114,182,0.9)]",
  "text-sky-300 drop-shadow-[0_0_12px_rgba(125,211,252,0.9)]",
  "text-violet-300 drop-shadow-[0_0_12px_rgba(196,181,253,0.9)]",
  "text-lime-300 drop-shadow-[0_0_12px_rgba(190,242,100,0.9)]",
  "text-amber-300 drop-shadow-[0_0_12px_rgba(252,211,77,0.9)]",
  "text-rose-400 drop-shadow-[0_0_12px_rgba(251,113,133,0.9)]",
];

export default function AboutPage() {
  const [displayedCount, setDisplayedCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const speed = isDeleting ? 90 : 160;

    const timer = setTimeout(() => {
      if (!isDeleting && displayedCount < FULL_TEXT.length) {
        setDisplayedCount((c) => c + 1);
      } else if (!isDeleting && displayedCount === FULL_TEXT.length) {
        setTimeout(() => setIsDeleting(true), 1200);
      } else if (isDeleting && displayedCount > 0) {
        setDisplayedCount((c) => c - 1);
      } else {
        setIsDeleting(false);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [displayedCount, isDeleting]);

  const visibleChars = FULL_TEXT.slice(0, displayedCount).split("");

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-4xl flex-col items-center justify-center px-4 py-12">
      {/* Neonic Aurora Border Wrapper */}
      <div className="relative w-full max-w-2xl">
        {/* Outer Neon Aurora Glow */}
        <div className="animate-aurora absolute -inset-1.5 rounded-[2rem] bg-gradient-to-r from-cyan-400 via-fuchsia-500 via-emerald-400 to-amber-400 opacity-85 blur-md" />

        {/* Crisp Animated Aurora Border */}
        <div className="animate-aurora relative rounded-[2rem] bg-gradient-to-r from-cyan-400 via-fuchsia-500 via-emerald-400 to-amber-400 p-[3px] shadow-2xl">
          <div className="flex flex-col items-center justify-center rounded-[calc(2rem-3px)] bg-slate-950/90 px-6 py-14 text-center backdrop-blur-md sm:px-12">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-4 py-1 text-xs font-bold uppercase tracking-widest text-fuchsia-300">
              <Heart className="h-3.5 w-3.5 fill-fuchsia-400 text-fuchsia-400" />
              YUMMY TUMMY
            </span>

            {/* Multi-Color Animated Thank You Text */}
            <h1 className="mt-6 flex min-h-[4.5rem] flex-wrap items-center justify-center text-4xl font-black tracking-widest sm:text-6xl">
              {visibleChars.map((char, idx) => (
                <span
                  key={idx}
                  className={
                    char === " "
                      ? "w-4 sm:w-6"
                      : LETTER_COLORS[idx % LETTER_COLORS.length]
                  }
                >
                  {char}
                </span>
              ))}
              <span className="ml-1 inline-block h-10 w-1.5 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.95)] sm:h-14" />
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
              Thanks for visiting <strong className="text-white">YUMMY TUMMY</strong> — your
              daily companion for tracking calories, protein, vitamins, and healthy vegetarian
              nutrition.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}