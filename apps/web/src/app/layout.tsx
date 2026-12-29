import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Fraunces, Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { DayspaceProvider } from "@/components/global/DayspaceProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DAYSPACE — Modular Personal OS",
  description:
    "Private tactile hardware-inspired Life OS uniting planning, tasks, habits, journaling, memories, cinema, music, reading, travel, learning, food, and privacy-first AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${inter.variable} ${spaceGrotesk.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased`}
      >
        <body className="min-h-full font-sans hw-chassis text-[#18191B]">
          <DayspaceProvider>{children}</DayspaceProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
