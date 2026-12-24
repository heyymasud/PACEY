/** 401/403: token dicabut atau salah (EC-DAT-01). */
export class IntervalsAuthError extends Error {
  constructor(readonly status: 401 | 403 = 401) {
    super("intervals.icu menolak kredensial");
  }
}

/** intervals.icu menolak tindakan ini. Pesan siap tampil. */
export class IntervalsDeniedError extends Error {}

/** Belum boleh meminta sekarang (429 atau anggaran harian habis); coba lagi setelah retryAt (EC-DAT-06, NFR-API-01). */
export class IntervalsDeferredError extends Error {
  constructor(readonly retryAt: Date, reason: string) {
    super(`Permintaan intervals.icu ditunda: ${reason}`);
  }
}

/** intervals.icu tidak terjangkau atau jawabannya tidak dikenali; sebab aslinya di `cause`. */
export class IntervalsUnavailableError extends Error {}

export class IntervalsHttpError extends IntervalsUnavailableError {
  constructor(readonly status: number, path: string) {
    super(`intervals.icu membalas ${status} untuk ${path}`);
  }
}

export class NotConnectedError extends Error {
  constructor() {
    super("intervals.icu belum terhubung");
  }
}

/** Akun intervals.icu lain, atau sudah dipakai pengguna lain. */
export class AthleteConflictError extends Error {
  constructor() {
    super("Akun intervals.icu ini tidak cocok dengan koneksi yang ada");
  }
}
