import { Suspense } from "react";
import { AuthFrame } from "@/widgets/auth-frame";
import { LoginForm } from "./LoginForm";

export const loginMetadata = { title: "Masuk — PACEY" };

export function LoginPage() {
  return (
    <AuthFrame intro="Pelatih sepeda yang menjelaskan kenapa. Program mingguan dari ride dan jadwalmu, lebih ringan saat badanmu lelah.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthFrame>
  );
}
