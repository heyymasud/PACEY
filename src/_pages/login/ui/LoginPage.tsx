import Link from "next/link";
import { Suspense } from "react";
import { SessionDial } from "@/entities/training-day";
import { ROUTES } from "@/shared/config";
import { LINK_CLASS } from "@/shared/ui";
import { LoginForm } from "./LoginForm";

/** Contoh sesi: gambar khas PACEY, bukan data siapa pun. */
const SAMPLE = { durationMin: 60, blocks: [{ minutes: 12, zone: 3 }, { minutes: 12, zone: 3 }], zoneTarget: 3 };

export const loginMetadata = { title: "Masuk — PACEY" };

export function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-5">
      <div className="flex w-full min-w-0 max-w-sm flex-col gap-6 sm:max-w-md sm:surface sm:p-10">
        <header>
          <div aria-hidden className="mb-5 [@media(max-height:43rem)]:hidden"><SessionDial session={SAMPLE} /></div>
          <h1 className="text-[min(3.75rem,20vw)] leading-none font-extrabold tracking-tight">PACEY</h1>
          <p className="mt-2 text-lg text-muted">Pelatih sepeda yang menjelaskan kenapa. Program mingguan dari ride dan jadwalmu, lebih ringan saat badanmu lelah.</p>
        </header>
        <Suspense>
          <LoginForm />
        </Suspense>
        <Link href={ROUTES.privacy} className={`${LINK_CLASS} -mt-4 self-start text-base text-muted`}>Kebijakan privasi</Link>
      </div>
    </main>
  );
}
