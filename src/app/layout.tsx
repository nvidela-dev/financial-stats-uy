import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
        <div className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 sm:px-6 lg:px-8">
          <header className="flex items-center justify-between border-b border-zinc-200 py-6 dark:border-zinc-800">
            <h1 className="text-xl font-semibold tracking-tight">
              Financial Stats UY
            </h1>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Sin cuenta. Sin registro. Sin seguimiento.
            </span>
          </header>

          <main className="flex-1 py-8">{children}</main>

          <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Tu informacion financiera nunca sale de tu dispositivo.
          </footer>
        </div>
      </body>
    </html>
  );
}
