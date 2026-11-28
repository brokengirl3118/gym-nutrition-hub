"use client";

import { useState, useEffect } from "react";

export default function AboutPage() {
  const fullText = "THANKYOU";
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let index = 0;
    let deleting = false;

    const interval = setInterval(() => {
      if (!deleting) {
        index++;
        setDisplayed(fullText.slice(0, index));
        if (index === fullText.length) {
          deleting = true;
        }
      } else {
        index--;
        setDisplayed(fullText.slice(0, index));
        if (index === 0) {
          deleting = false;
        }
      }
    }, 220);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="flex min-h-[80vh] items-center justify-center px-4">
      <h1 className="bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-500 bg-clip-text text-6xl font-black tracking-widest text-transparent sm:text-8xl md:text-9xl">
        {displayed}
        <span className="ml-1 inline-block animate-pulse text-pink-500">|</span>
      </h1>
    </main>
  );
}