import { SessionView } from "./SessionView";

export const sessionMetadata = { title: "Sesi — PACEY" };

export async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  return <SessionView initialId={(await params).id} />;
}
