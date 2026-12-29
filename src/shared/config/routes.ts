export const ROUTES = {
  login: "/masuk",
  privacy: "/privasi",
  /** Persetujuan kebijakan privasi, sebelum onboarding. */
  consent: "/persetujuan",
  /** Halaman satu undangan: pakai invitePath(). */
  invite: "/undangan",
  admin: "/admin",
  onboarding: "/onboarding",
  /** Tujuan setelah login, onboarding, OAuth, dan dari ikon PWA = halaman Hari ini. */
  home: "/hari-ini",
  /** Minggu ini dan event di depan. */
  program: "/program",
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
  events: "/event",
  newEvent: "/event/baru",
  progress: "/progres",
  /** Rapor satu bulan: pakai monthReportPath(). */
  monthReport: "/rapor",
  settings: "/pengaturan",
  /** Galeri komponen, hanya mode pengembangan. */
  componentGallery: "/komponen",
} as const;

/** Pengaturan dengan bagian Unggah ride terbuka. */
export const UPLOAD_PATH = `${ROUTES.settings}?buka=unggah`;
/** Pengaturan dengan formulir Jadwal terbuka. */
export const SCHEDULE_PATH = `${ROUTES.settings}?buka=jadwal`;
/** Pengaturan dengan daftar Sepeda terbuka. */
export const BIKES_PATH = `${ROUTES.settings}?buka=sepeda`;
/** Login setelah akun dihapus, supaya layarnya bisa memberi tahu. */
export const DELETED_LOGIN_PATH = `${ROUTES.login}?akun=dihapus`;
export const invitePath = (code: string) => `${ROUTES.invite}/${encodeURIComponent(code)}`;
export const sessionPath = (sessionId: string) => `${ROUTES.session}/${encodeURIComponent(sessionId)}`;
/** Stok fueling yang dibuka dari satu sesi, supaya tombol kembalinya ke sesi itu. */
export const sessionStockPath = (sessionId: string) => `${ROUTES.fuelStock}?${new URLSearchParams({ sesi: sessionId })}`;
/** Coach dengan satu ride sebagai bahan pembicaraan; tanggalnya hanya untuk label. */
export const rideChatPath = (rideId: string, date: string) => `${ROUTES.chat}?${new URLSearchParams({ ride: rideId, tanggal: date })}`;
/** `month` = "2026-12". */
export const monthReportPath = (month: string) => `${ROUTES.monthReport}/${encodeURIComponent(month)}`;
export const eventPath = (eventId: string) => `${ROUTES.events}/${encodeURIComponent(eventId)}`;
/** Setelah menyimpan: `isReplanned` = program minggu ini sedang disusun ulang, dan halamannya memberi tahu. */
export const savedEventPath = (eventId: string, isReplanned: boolean) => `${eventPath(eventId)}${isReplanned ? "?susun=ulang" : ""}`;
export const insightPath = (rideId: string) => `${ROUTES.insight}/${encodeURIComponent(rideId)}`;
