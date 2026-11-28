import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DreamNodes Control",
  description: "Minimalist Infrastructure Automation & Routing Control",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#09090b] text-[#fafafa] min-h-screen antialiased selection:bg-zinc-800">
        {children}
      </body>
    </html>
  );
}
