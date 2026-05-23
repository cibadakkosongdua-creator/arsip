import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { CustomCursor } from "@/components/ui/custom-cursor";
import { GlobalContextMenu } from "@/components/ui/global-context-menu";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Arsip — Sistem Manajemen Persuratan",
  description:
    "Sistem Manajemen Persuratan & Pengarsipan SD Negeri 02 Cibadak.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${outfit.variable} font-sans h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <LenisProvider>
            <ScrollProgress />
            <CustomCursor />
            <GlobalContextMenu />
            <TooltipProvider delay={300}>
              {children}
              <Toaster
                position="top-center"
                richColors
                toastOptions={{
                  classNames: {
                    toast: "font-sans rounded-2xl shadow-[0_15px_40px_-10px_rgba(16,185,129,0.3)] border border-white/60 dark:border-emerald-900/30 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-2xl px-5 py-4 mt-2",
                    title: "font-bold text-[15px] tracking-tight text-slate-900 dark:text-slate-100",
                    description: "text-[13px] font-medium text-slate-500 dark:text-slate-400 mt-0.5",
                    icon: "mr-2 scale-110",
                    actionButton: "bg-emerald-500 hover:bg-emerald-600 text-white rounded-full px-4 py-1.5 text-xs font-semibold transition-all hover:scale-105 shadow-md shadow-emerald-500/20",
                    cancelButton: "bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  },
                }}
              />
            </TooltipProvider>
          </LenisProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
