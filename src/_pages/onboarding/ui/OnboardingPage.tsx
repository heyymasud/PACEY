import { Suspense } from "react";
import { OnboardingFlow } from "./OnboardingFlow";

export const onboardingMetadata = { title: "Mulai — PACEY" };

export function OnboardingPage() {
  return (
    <main className="mx-auto w-full max-w-md px-5 pt-4 pb-16 sm:max-w-lg">
      <Suspense>
        <OnboardingFlow />
      </Suspense>
    </main>
  );
}
