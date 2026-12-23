import { Suspense } from "react";
import { OnboardingFlow } from "./OnboardingFlow";

export const onboardingMetadata = { title: "Mulai — PACEY" };

export function OnboardingPage() {
  return (
    <main tabIndex={-1} className="mx-auto w-full max-w-md px-5 pt-4 pb-16 outline-none sm:max-w-lg">
      <Suspense>
        <OnboardingFlow />
      </Suspense>
    </main>
  );
}
