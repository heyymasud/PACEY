import { Suspense } from "react";
import { OnboardingFlow } from "./OnboardingFlow";
import { pageTitle } from "@/shared/i18n-rsc";

export const onboardingMetadata = pageTitle("Mulai");

export function OnboardingPage() {
  return (
    <main tabIndex={-1} className="mx-auto w-full max-w-md px-5 pt-top-safe pb-16 outline-none sm:max-w-lg">
      <Suspense>
        <OnboardingFlow />
      </Suspense>
    </main>
  );
}
