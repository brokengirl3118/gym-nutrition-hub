"use client";

import { usePathname } from "next/navigation";

const PAGE_BACKGROUNDS: Record<string, string> = {
  "/": "/bgimages/bg-home.jpg",
  "/daily-diet": "/bgimages/bg-daily-diet.jpg",
  "/foods": "/bgimages/bg-foods.jpg",
  "/compare": "/bgimages/bg-compare.jpg",
  "/tracker": "/bgimages/bg-tracker.jpg",
  "/calculator": "/bgimages/bg-calculator.jpg",
  "/vitamins": "/bgimages/bg-vitamins.jpg",
  "/about": "/bgimages/bg-about.jpg",
};

export default function PageBackground() {
  const pathname = usePathname();
  const bgImage = PAGE_BACKGROUNDS[pathname] || PAGE_BACKGROUNDS["/"];

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 bg-slate-50">
      {/* Page-specific background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-500"
        style={{ backgroundImage: `url('${bgImage}')` }}
      />
      {/* Soft white glass overlay so text & cards stay easy to read */}
      <div className="absolute inset-0 bg-white/65 backdrop-blur-[1px]" />
    </div>
  );
}