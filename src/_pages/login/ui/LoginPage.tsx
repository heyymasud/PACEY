import Link from "next/link";
import { Suspense } from "react";
import { ROUTES } from "@/shared/config";
import { LINK_CLASS } from "@/shared/ui";
import { LoginForm } from "./LoginForm";

export const loginMetadata = { title: "Masuk — PACEY" };

export function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="flex w-full min-w-0 max-w-sm flex-col gap-8 sm:max-w-md sm:border sm:border-rule sm:p-10">
        <header className="border-b border-rule pb-4">
          <h1 className="font-data text-[min(4.5rem,24vw)] leading-none font-bold tracking-tight">PACEY</h1>
          <p className="mt-2 text-lg text-muted">Pelatih sepeda yang menjelaskan kenapa.</p>
        </header>
        <Suspense>
          <LoginForm />
        </Suspense>
        <Link href={ROUTES.privacy} className={`${LINK_CLASS} -mt-6 self-start text-base text-muted`}>Kebijakan privasi</Link>
      </div>
    </main>
  );
}
