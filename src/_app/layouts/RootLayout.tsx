import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import type { ReactNode } from "react";
import "../styles/globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const barlowCondensed = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-barlow-condensed" });

/* Kontrak arah desain (impeccable); sengaja hanya di sumber, tidak dikirim ke browser.
THESIS: PACEY dibaca seperti layar data di setang: satu field besar menjawab pertanyaan sekarang, field kecil berlabel di sekitarnya; menolak kartu-kartu metrik + ring progres khas app fitness.
OWN-WORLD: kaca LCD abu-hijau (terang) / layar berlampu latar hitam (gelap), tinta segmen hitam, label field kecil kapital, grid bergaris 1px, angka Barlow Condensed tabular besar, oranye hanya untuk aksi utama.
STORY: pengguna melirik, langsung tahu satu hal yang harus dilakukan, lalu bertindak dengan satu tap.
FIRST VIEWPORT: login = field nama PACEY di atas, dua field data (email, kata sandi) bergaris grid, tombol Masuk oranye selebar kolom di bawahnya.
FORM: Layar Data Bike Computer, kandidat #1 daftar saya, seed 093cc20a.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
*/

export const metadata: Metadata = {
  title: "PACEY",
  description: "PACEY — pelatih sepeda berbasis AI",
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
  appleWebApp: { title: "PACEY", capable: true },
};

/** `cover` membuat env(safe-area-inset-*) terisi di iPhone (navigasi bawah). */
export const viewport: Viewport = { viewportFit: "cover" };

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body className="min-h-dvh bg-ground pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
