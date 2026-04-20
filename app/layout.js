import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import ThemeToggle from "@/components/ThemeToggle";
import BottomNav from "@/components/BottomNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Archie - Study Notes",
  description: "Share and discover study notes",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeToggle />
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
