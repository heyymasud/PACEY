"use client";

import { Bell, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { fetchNotifications, markRead, type NotificationItem } from "@/entities/notification";
import { clockOf, dayLabel, formatShortDate, localDay } from "@/entities/training-day";
import { PushToggle } from "@/features/push-subscribe";
import { ROUTES } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { LoadError } from "@/shared/ui";
import { KIND_ICONS } from "../config/kind-icons";
import { useT } from "@/shared/i18n";

const RECENT = ["Hari ini", "Kemarin"];
const OLDER = "Sebelumnya";
const ROW = "flex min-h-14 items-center gap-3 px-5 py-4";

function Item({ item: { kind, title, body, url, createdAt, isNew }, hasDate }: { item: NotificationItem; hasDate: boolean }) {
  const t = useT();
  const Icon = KIND_ICONS[kind] ?? Bell;
  const text = (
    <>
    <span aria-hidden className={`grid size-11 shrink-0 place-items-center self-start rounded-full ${isNew ? "accent-fill" : "well"}`}><Icon size={22} /></span>
    <span className="min-w-0 flex-1 wrap-anywhere">
      <span className="block type-heading group-hover:underline">{title}</span>
      <span className="mt-1 block max-w-prose text-lg">{body}</span>
      <span className="mt-1 block text-base text-muted">{isNew && <strong className="font-bold text-mark">{t("Baru ·")}{" "}</strong>}{hasDate && `${formatShortDate(t, localDay(new Date(createdAt)))}, `}{clockOf(t, createdAt)}</span>
    </span>
    </>
  );
  return (
    <li className="border-rule not-first:border-t">
      {url && url !== ROUTES.notifications ? <Link href={url} className={`group focus-visible:-outline-offset-4 ${ROW}`}>{text}<ChevronRight aria-hidden size={20} className="shrink-0 text-muted" /></Link> : <div className={ROW}>{text}</div>}
    </li>
  );
}

function List() {
  const t = useT();
  const { data, error, retry } = useLoad(fetchNotifications);
  // Penanda "Baru" tetap terlihat karena daftarnya sudah dimuat; angka di menu disegarkan saat pindah layar.
  useEffect(() => { if (data) markRead().catch(() => { /* dicoba lagi saat layar ini dibuka berikutnya */ }); }, [data]);
  if (error && !data) return <LoadError message={error.message} onRetry={retry} />;
  if (!data) return <div role="status" aria-label={t("Memuat")} className="flex flex-col gap-4"><div className="h-24 surface" /><div className="h-24 surface" /></div>;
  if (data.items.length === 0) return <p className="surface px-5 py-4 text-lg">{t("Belum ada notifikasi. Kabar pertama datang setelah ride berikutnya.")}</p>;
  const now = new Date();
  const groups = new Map<string, NotificationItem[]>();
  for (const item of data.items) {
    const label = dayLabel(t, localDay(new Date(item.createdAt)), now);
    const title = RECENT.some((recent) => t(recent) === label) ? label : t(OLDER);
    groups.set(title, [...(groups.get(title) ?? []), item]);
  }
  return [...groups].map(([title, items]) => (
    <section key={title} aria-label={title}>
      <h2 className="mb-3 type-heading">{title}</h2>
      <ul className="surface">{items.map((item) => <Item key={item.id} item={item} hasDate={title === t(OLDER)} />)}</ul>
    </section>
  ));
}

/** Kotak notifikasi (FR-NTF-02) dan izin push di perangkat ini. */
export function NotificationsView() {
  return <div className="mt-6 flex flex-col gap-6"><PushToggle /><List /></div>;
}
