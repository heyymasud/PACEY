import type { useSubmit } from "@/shared/lib";

/** Layar tanpa isian: hanya butuh tombol kirimnya. */
export type SubmitState = Pick<ReturnType<typeof useSubmit>, "pending" | "submit" | "message">;
