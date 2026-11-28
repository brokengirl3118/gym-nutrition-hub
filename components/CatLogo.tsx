"use client";

export default function CatLogo({ size = 40 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative inline-flex shrink-0 items-center justify-center"
    >
      <svg
        viewBox="0 0 64 64"
        className="h-full w-full animate-cat-bounce drop-shadow-sm"
      >
        {/* Floating Pink Heart */}
        <path
          d="M52 10 C50 7 46 9 52 15 C58 9 54 7 52 10 Z"
          fill="#ec4899"
          className="animate-heart-float"
        />
        {/* Left & Right Ears */}
        <path
          d="M14 27 L17 11 L29 21 Z"
          fill="#f472b6"
          stroke="#db2777"
          strokeWidth="2.4"
          strokeLinejoin="round"
          className="origin-bottom animate-ear-wiggle"
        />
        <path
          d="M50 27 L47 11 L35 21 Z"
          fill="#f472b6"
          stroke="#db2777"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Inner Ears */}
        <path d="M17.5 23 L19 15 L25 21 Z" fill="#fce7f3" />
        <path d="M46.5 23 L45 15 L39 21 Z" fill="#fce7f3" />
        {/* Head */}
        <ellipse
          cx="32"
          cy="38"
          rx="20"
          ry="17"
          fill="#fbcfe8"
          stroke="#db2777"
          strokeWidth="2.4"
        />
        {/* Cute Eyes */}
        <circle cx="24" cy="36" r="2.8" fill="#1e293b" />
        <circle cx="25" cy="35" r="0.9" fill="#ffffff" />
        <circle cx="40" cy="36" r="2.8" fill="#1e293b" />
        <circle cx="41" cy="35" r="0.9" fill="#ffffff" />
        {/* Pink Blush Cheeks */}
        <ellipse cx="18.5" cy="41" rx="3.2" ry="2" fill="#f472b6" opacity="0.65" />
        <ellipse cx="45.5" cy="41" rx="3.2" ry="2" fill="#f472b6" opacity="0.65" />
        {/* Heart Nose */}
        <path d="M32 39.5 C30 37 27.5 39 32 42.5 C36.5 39 34 37 32 39.5 Z" fill="#e11d48" />
        {/* Smile */}
        <path
          d="M27.5 45 Q32 48.5 36.5 45"
          fill="none"
          stroke="#be185d"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Whiskers */}
        <path d="M10 38 L16 39 M10 42 L16 42" stroke="#db2777" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M54 38 L48 39 M54 42 L48 42" stroke="#db2777" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}