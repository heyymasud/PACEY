import { ROUTES } from "@/shared/config";
import { BackLink, TITLE_CLASS } from "@/shared/ui";
import { MemoriesView } from "./MemoriesView";

export const memoriesMetadata = { title: "Yang coach ingat — PACEY" };

export function MemoriesPage() {
  return (
    <>
      <BackLink href={ROUTES.chat}>Coach</BackLink>
      <h1 tabIndex={-1} className={`mt-5 mb-6 outline-none ${TITLE_CLASS}`}>Yang coach ingat tentang kamu</h1>
      <MemoriesView />
    </>
  );
}
