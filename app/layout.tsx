
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/Navbar";

export const metadata: Metadata = {
  title: "BuildForge",
  description: "Plan your PC build with BuildForge.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#101318] text-white">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
