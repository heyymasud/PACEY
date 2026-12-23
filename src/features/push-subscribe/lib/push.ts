import { ApiError, apiFetch } from "@/shared/api";

const WORKER = "/sw.js";
const SUBSCRIBE = "/api/push/subscribe";

/** pasang = iPhone yang belum membuka PACEY dari layar utama; belum_siap = server belum punya kunci push. */
export type PushStatus = "aktif" | "mati" | "ditolak" | "pasang" | "tidak_didukung" | "belum_siap";

/** iPad memakai nama Mac, jadi dikenali dari layar sentuhnya. */
const isApplePhone = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const fetchKey = async () => (await apiFetch<{ publicKey: string | null }>(SUBSCRIBE)).publicKey;
const register = (subscription: PushSubscription) => apiFetch<{ isNew: boolean }>(SUBSCRIBE, { method: "POST", body: subscription });
const currentSubscription = async () => (await navigator.serviceWorker.getRegistration(WORKER))?.pushManager.getSubscription();

/** Langganan yang ada didaftarkan ulang, jadi yang terhapus di server pulih sendiri. */
export async function readPushStatus(): Promise<PushStatus> {
  if (!isSupported()) return isApplePhone() ? "pasang" : "tidak_didukung";
  if (Notification.permission === "denied") return "ditolak";
  if (!(await fetchKey())) return "belum_siap";
  const subscription = await currentSubscription();
  if (!subscription || Notification.permission !== "granted") return "mati";
  try {
    await register(subscription);
    return "aktif";
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return "mati"; // terdaftar untuk akun lain
    throw error;
  }
}

async function subscribe(applicationServerKey: string): Promise<PushSubscription> {
  try {
    await navigator.serviceWorker.register(WORKER);
    const { pushManager } = await navigator.serviceWorker.ready;
    await (await pushManager.getSubscription())?.unsubscribe();
    return await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
  } catch {
    throw new Error("Browser ini belum bisa menerima notifikasi. Coba lagi, atau buka PACEY di Chrome atau Safari."); // pesan browser berbahasa Inggris
  }
}

/** Dipanggil langsung dari tap: iPhone menolak permintaan izin di luar itu. Selalu membuat langganan baru. */
export async function enablePush(): Promise<PushStatus> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "ditolak" : "mati";
  const publicKey = await fetchKey();
  if (!publicKey) return "belum_siap";
  await register(await subscribe(publicKey));
  return "aktif";
}

/** Barisnya di server terhapus saat push berikutnya ditolak (404/410). */
export async function disablePush(): Promise<void> {
  if (isSupported()) await (await currentSubscription())?.unsubscribe();
}
