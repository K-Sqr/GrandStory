import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GrandStory — Save Your Family's Stories",
  description:
    "GrandStory uses AI to interview your loved ones and turn their memories into a beautiful digital keepsake.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-background">
        {/* Navigation */}
        <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm print:hidden">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="font-serif text-xl font-semibold tracking-tight text-foreground hover:text-accent transition-colors"
            >
              GrandStory
            </Link>
            <nav className="flex items-center gap-6">
              <Link
                href="/start"
                className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-accent-light hover:shadow-[0_4px_16px_-4px_rgba(77,110,44,0.4)]"
              >
                Start a Story
              </Link>
            </nav>
          </div>
        </header>

        {children}
      </body>
    </html>
  );
}
