import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Free Solar Assessment — SolarPro Installers",
  description: "Find out if solar is right for your property. Get a free assessment in 2 minutes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geist.className} bg-zinc-950 text-white antialiased`}>{children}</body>
    </html>
  );
}
