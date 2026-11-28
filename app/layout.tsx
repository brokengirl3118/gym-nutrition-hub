import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import UserProvider from "@/components/UserProvider";
import ClickFlowers from "@/components/ClickFlowers";
import PageBackground from "@/components/PageBackground";

export const metadata: Metadata = {
  title: "YUMMY TUMMY",
  description:
    "YUMMY TUMMY — Global food nutrition, calories, protein, and vitamins tracker.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-900 antialiased">
        <PageBackground />
        <ClickFlowers />
        <UserProvider>
          <Navbar />
          {children}
        </UserProvider>
      </body>
    </html>
  );
}