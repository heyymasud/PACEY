export const ROUTES = {
  login: "/masuk",
  privacy: "/privasi",
  onboarding: "/onboarding",
  /** Tujuan setelah login, onboarding, dan dari ikon PWA. Ganti ke `today` saat Hari ini dibangun (S3-04). */
  home: "/pengaturan",
  today: "/hari-ini",
  chat: "/coach",
  notifications: "/notifikasi",
  settings: "/pengaturan",
  /** Galeri komponen, hanya mode pengembangan. */
  componentGallery: "/komponen",
} as const;
