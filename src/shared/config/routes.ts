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
  memories: "/coach/memori",
  metrics: "/ringkasan",
  notifications: "/notifikasi",
  /** Halaman satu ride: pakai insightPath(). */
  insight: "/insight",
  /** Halaman satu minggu: /laporan/[Senin]. */
  weeklyReport: "/laporan",
  settings: "/pengaturan",
  /** Galeri komponen, hanya mode pengembangan. */
  componentGallery: "/komponen",
} as const;

export const sessionPath = (sessionId: string) => `${ROUTES.session}/${encodeURIComponent(sessionId)}`;
/** Stok fueling yang dibuka dari satu sesi, supaya tombol kembalinya ke sesi itu. */
export const sessionStockPath = (sessionId: string) => `${ROUTES.fuelStock}?${new URLSearchParams({ sesi: sessionId })}`;
/** Coach dengan satu ride sebagai bahan pembicaraan; tanggalnya hanya untuk label. */
export const rideChatPath = (rideId: string, date: string) => `${ROUTES.chat}?${new URLSearchParams({ ride: rideId, tanggal: date })}`;
export const insightPath = (rideId: string) => `${ROUTES.insight}/${encodeURIComponent(rideId)}`;
