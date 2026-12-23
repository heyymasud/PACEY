export const EXTERNAL_URLS = {
  intervals: "https://intervals.icu",
  /** Halaman pengaturan akun: hubungkan perangkat, ID atlet, dan API key. */
  intervalsSettings: "https://intervals.icu/settings",
  bmkg: "https://www.bmkg.go.id",
  /** Halaman API yang memuat atribusi CAMS (CC BY 4.0). */
  openMeteo: "https://open-meteo.com/en/docs/air-quality-api",
  /** Tabel Komposisi Pangan Indonesia, Kementerian Kesehatan. */
  tkpi: "https://www.panganku.org",
  /** Nomor darurat Indonesia → tautan telepon. */
  emergency: { "112": "tel:112", "119": "tel:119" },
} as const;

export const intervalsActivityUrl = (activityId: string) => `${EXTERNAL_URLS.intervals}/activities/${encodeURIComponent(activityId)}`;
