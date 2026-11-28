"use client";

import { useEffect, useState } from "react";

interface FlowerParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  emoji: string;
  size: number;
}

const FLOWERS = ["🌸", "🌸", "🌸", "🌸", "🌸", "🌸", "🌸"];

export default function ClickFlowers() {
  const [particles, setParticles] = useState<FlowerParticle[]>([]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const count = 8; // Bunch of 8 flowers per click
      const now = Date.now();
      const burst: FlowerParticle[] = Array.from({ length: count }, (_, i) => {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const distance = 35 + Math.random() * 55;
        return {
          id: now + i + Math.random(),
          x: e.clientX,
          y: e.clientY,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance - 15,
          rot: (Math.random() - 0.5) * 180,
          emoji: FLOWERS[Math.floor(Math.random() * FLOWERS.length)],
          size: 16 + Math.floor(Math.random() * 10),
        };
      });

      setParticles((prev) => [...prev, ...burst]);

      setTimeout(() => {
        const ids = new Set(burst.map((b) => b.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 900);
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="animate-flower-burst fixed select-none"
          style={
            {
              left: p.x,
              top: p.y,
              fontSize: `${p.size}px`,
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
              "--rot": `${p.rot}deg`,
            } as React.CSSProperties
          }
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}