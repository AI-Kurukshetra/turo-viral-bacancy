import type { Metadata } from "next";
import { Sora, Space_Grotesk } from "next/font/google";
import "@/styles/globals.css";
import NavBar from "@/components/NavBar";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap"
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

export const metadata: Metadata = {
  title: "RideGrid",
  description: "Marketplace for premium vehicle rentals."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sora.variable} ${spaceGrotesk.variable}`}>
      <body className="font-body antialiased">
        <NavBar />
        {children}
      </body>
    </html>
  );
}
