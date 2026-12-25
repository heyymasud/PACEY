import { Suspense } from "react";
import { AuthFrame } from "@/widgets/auth-frame";
import { LoginForm } from "./LoginForm";
import { getT, pageTitle } from "@/shared/i18n-rsc";

export const loginMetadata = pageTitle("Masuk");

export async function LoginPage() {
  const t = await getT();
  return (
    <AuthFrame intro={t("Pelatih sepeda yang menjelaskan kenapa. Program mingguan dari ride dan jadwalmu, lebih ringan saat badanmu lelah.")}>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthFrame>
  );
}
