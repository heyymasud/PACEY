import type { ReactNode } from "react";
import { AppShell } from "@/widgets/app-shell";

/** Layout route group `(app)`: semua layar setelah login. */
export function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
