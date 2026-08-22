import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ripple Chess",
  description: "Play chess online — vs computer or local two-player",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
