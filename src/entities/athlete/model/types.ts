import type { Language } from "@/shared/i18n";

export type Wilayah = { code: string; kelurahan: string; kecamatan: string; kabkota: string; provinsi: string };
export type HrSensor = "pergelangan" | "chest_strap" | "armband";
export type Goal = "performa" | "bugar" | "turun_berat" | "event";
export type Bike = "road" | "mtb" | "gravel" | "harian";
/** Satu sepeda di daftar pengguna; bobotnya boleh kosong. */
export type OwnedBike = { id: string; name: string; kind: Bike; weightKg: number | null };
export type Sex = "pria" | "wanita";
export type Tone = "santai" | "formal" | "tegas";

/** Jawaban GET /api/account; `name` "" = belum diisi. */
export type Account = { name: string; email: string; gender: Sex; tier: number };
export type Device = { hrSensor: HrSensor; deviceName: string | null };
export type Goals = { primary: Goal; secondary: Goal | null };
export type Schedule = { days: { available: boolean; maxMinutes: number }[]; longRideWeekday: number | null; rideTime: string };
export type ProfileBase = { birthYear: number; sex: Sex; weightKg: number; heightCm: number; bikes: Bike[]; vegetarian: boolean; allergies: string[]; foodRestrictions: string[] };
export type Profile = ProfileBase & { wilayah: Wilayah };
export type Connection = { status: "belum" | "terhubung" | "terputus"; /** Izin unggah file ride sudah diberikan. */ canUpload: boolean; oauthAvailable: boolean; /** Hanya admin, selama OAuth belum dipasang. */ apiKeyAllowed: boolean; deviceHint: string | null };

/** Jawaban GET /api/settings; bagian yang belum diisi = null. */
export type Settings = {
  isAdmin: boolean;
  onboardingStep: number;
  locked: "skrining" | "bendera_merah" | null;
  /** Tanggal mulai jeda; null = program berjalan. */
  pausedSince: string | null;
  language: Language;
  tone: Tone;
  connection: Connection;
  device: Device | null;
  profile: Profile | null;
  goals: Goals | null;
  schedule: Schedule | null;
  screening: { result: "aman" | "berisiko"; doctorCleared: boolean } | null;
};

/** Yang dikirim formulir; angka kosong menjadi null dan ditolak server dengan pesan per field. */
export type SectionData = {
  profile: Omit<ProfileBase, "sex"> & { sex: Sex | undefined; wilayahCode: string | undefined };
  schedule: Schedule;
  device: { hrSensor: HrSensor | undefined; deviceName: string | null };
  goals: { primary: Goal | undefined; secondary: Goal | null };
  tone: { tone: Tone };
  language: { language: Language };
};
export type SaveResult = { wilayahReplaced?: { chosen: string; used: string } };
