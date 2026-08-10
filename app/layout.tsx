import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Web Socket Chat Interface",
  description: "Powered by ZayonSoft. David Nwadiani's Arduino task",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
