import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sociality",
  description: "Social media platform by Sociality",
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
