export const ROUTES = {
  login: "/masuk",
  privacy: "/privasi",
  onboarding: "/onboarding",
  /** Tujuan setelah login, onboarding, OAuth, dan dari ikon PWA = halaman Hari ini. */
  home: "/hari-ini",
  /** Halaman satu sesi: pakai sessionPath(). */
  session: "/sesi",
  fuelStock: "/stok-fueling",
  chat: "/coach",
  notifications: "/notifikasi",
  settings: "/pengaturan",
  /** Galeri komponen, hanya mode pengembangan. */
  componentGallery: "/komponen",
} as const;

export const sessionPath = (sessionId: string) => `${ROUTES.session}/${encodeURIComponent(sessionId)}`;
