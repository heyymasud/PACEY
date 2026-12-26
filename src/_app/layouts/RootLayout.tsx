import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { THEME_SCRIPT } from "@/features/switch-theme";
import { LanguageProvider } from "@/shared/i18n";
import { dictionaryFor, getLanguage, getT } from "@/shared/i18n-rsc";
import { Toaster } from "@/shared/ui";
import "../styles/globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

/* Kontrak arah desain (impeccable); sengaja hanya di sumber, tidak dikirim ke browser.
THESIS: PACEY dibaca seperti instrumen yang bisa disentuh: satu dial menjawab "hari ini ngapain", sisanya kartu tenang di sekitarnya.
OWN-WORLD: "Grafit" (keputusan pemilik 2026-12-24): kaca untuk yang melayang, permukaan timbul untuk yang disentuh, cekungan untuk data; grafit dan emas, Plus Jakarta Sans.
STORY: pengguna melirik, langsung tahu satu hal yang harus dilakukan, lalu bertindak dengan satu tap.
FIRST VIEWPORT: login = nama PACEY, dua isian cekung, satu tombol grafit selebar kolom.
FORM: konsep D dari docs/shared/design/audits/uiux-menyeluruh.md; susunan tiap layar menyusul per tahap.
*/

export const generateMetadata = async (): Promise<Metadata> => ({
  title: "PACEY",
  description: (await getT())("PACEY — pelatih sepeda berbasis AI"),
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
  appleWebApp: { title: "PACEY", capable: true },
});

/** `cover` membuat env(safe-area-inset-*) terisi di iPhone (navigasi bawah). */
export const viewport: Viewport = { viewportFit: "cover" };

export async function RootLayout({ children }: { children: ReactNode }) {
  const language = await getLanguage();
  return (
    // data-theme dipasang skrip di bawah sebelum React berjalan.
    <html lang={language} className={jakarta.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body className="min-h-dvh pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] font-sans text-ink antialiased">
        <LanguageProvider language={language} dictionary={dictionaryFor(language)}>{children}<Toaster /></LanguageProvider>
      </body>
    </html>
  );
}
