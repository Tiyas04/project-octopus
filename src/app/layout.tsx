import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { DayspaceProvider } from "@/components/global/DayspaceProvider";

const inter = Inter({
  variable: "--font-inter",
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
  title: "DAYSPACE — Your Personal Life OS",
  description:
    "Private multi-world Life OS uniting planning, tasks, habits, journaling, memories, cinema, music, reading, travel, learning, food, and privacy-first AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${inter.variable} ${fraunces.variable} ${jetbrainsMono.variable} h-full antialiased`}
      >
        <body className="min-h-full font-sans bg-[#F7F4EE] text-slate-900">
          <DayspaceProvider>{children}</DayspaceProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
