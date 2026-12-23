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
  /** Halaman satu ride: pakai insightPath(). */
  insight: "/insight",
  settings: "/pengaturan",
  /** Galeri komponen, hanya mode pengembangan. */
  componentGallery: "/komponen",
} as const;

export const sessionPath = (sessionId: string) => `${ROUTES.session}/${encodeURIComponent(sessionId)}`;
export const insightPath = (rideId: string) => `${ROUTES.insight}/${encodeURIComponent(rideId)}`;
