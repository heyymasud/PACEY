import { useRouter } from "next/navigation";
import { type Language, LANGUAGE_COOKIE, LANGUAGE_MAX_AGE_S } from "@/shared/i18n";

/** Menulis pilihan ke cookie, lalu server menggambar ulang layarnya tanpa menghapus isian. */
export function useApplyLanguage() {
  const router = useRouter();
  return (language: Language) => {
    document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=${LANGUAGE_MAX_AGE_S}; samesite=lax`;
    router.refresh();
  };
}
