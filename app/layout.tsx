import type { Metadata } from "next";
import "./globals.css";
import { Manrope, Public_Sans } from "next/font/google";
import { cn } from "@/lib/utils";

const publicSansHeading = Public_Sans({subsets:['latin'],variable:'--font-heading'});

const manrope = Manrope({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = { title: "Relay", description: "Sales CRM" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("relay font-sans", manrope.variable, publicSansHeading.variable)}>
      <body>{children}</body>
    </html>
  );
}
