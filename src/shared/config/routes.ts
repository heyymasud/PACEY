export const ROUTES = {
  login: "/masuk",
  privacy: "/privasi",
  onboarding: "/onboarding",
  /** Tujuan setelah login, onboarding, OAuth, dan dari ikon PWA = halaman Hari ini. */
  home: "/hari-ini",
  chat: "/coach",
  notifications: "/notifikasi",
  settings: "/pengaturan",
  /** Galeri komponen, hanya mode pengembangan. */
  componentGallery: "/komponen",
} as const;
