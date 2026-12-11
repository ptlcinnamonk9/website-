import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = { title: "PTL Cinnamon K9 | Good dogs. Good days.", description: "Thoughtful dog training, gentle grooming and a cosy hostel stay. Meet PTL Cinnamon K9." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Providers><SiteHeader />{children}<SiteFooter /></Providers></body></html>;
}
