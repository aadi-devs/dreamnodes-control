import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DreamNodes Control",
  description: "Futuristic Infrastructure Automation & Routing Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#050508] text-slate-100 min-h-screen antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
