import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Providers } from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Financial Stats UY",
  description:
    "Visualiza tus gastos a partir de tus estados de cuenta. Todo se procesa en tu dispositivo — tu informacion nunca sale de tu computadora.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <div className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 sm:px-6 lg:px-8">
            <header className="flex items-center justify-between border-b border-zinc-200 py-6 dark:border-zinc-800">
              <div className="flex items-center gap-6">
                <Link href="/" className="text-xl font-semibold tracking-tight">
                  Financial Stats UY
                </Link>
                <nav className="flex gap-4 text-sm">
                  <Link
                    href="/"
                    className="text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/categorize"
                    className="text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    Categorias
                  </Link>
                </nav>
              </div>
              <span className="hidden text-sm text-zinc-500 sm:inline dark:text-zinc-400">
                Sin cuenta. Sin registro. Sin seguimiento.
              </span>
            </header>

            <main className="flex-1 py-8">{children}</main>

            <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              Tu informacion financiera nunca sale de tu dispositivo.
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
