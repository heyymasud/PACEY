"use client";

import { Bell, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { fetchNotifications, markRead, type NotificationItem } from "@/entities/notification";
import { clockOf, dayLabel, formatShortDate, localDay } from "@/entities/training-day";
import { PushToggle } from "@/features/push-subscribe";
import { ROUTES } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { EmptyState, ListSkeleton, LoadError, Panel } from "@/shared/ui";
import { KIND_ICONS } from "../config/kind-icons";
import { useT } from "@/shared/i18n";

const RECENT = ["Hari ini", "Kemarin"];
const OLDER = "Sebelumnya";
const ROW = "flex min-h-14 items-center gap-3.5 px-4 py-3.5";

function Item({ item: { kind, title, body, url, createdAt, isNew }, hasDate }: { item: NotificationItem; hasDate: boolean }) {
  const t = useT();
  const Icon = KIND_ICONS[kind] ?? Bell;
  const text = (
    <>
    <span aria-hidden className={`grid size-9 shrink-0 place-items-center self-start rounded-xl max-[18.5rem]:hidden ${isNew ? "accent-fill" : "well"}`}><Icon size={19} strokeWidth={2.2} /></span>
    <span className="min-w-0 flex-1 wrap-anywhere">
      <span className="block text-lg leading-tight font-semibold">{title}</span>
      <span className="mt-1 block max-w-prose text-base text-muted">{body}</span>
      <span className="mt-1 block text-sm text-muted">{isNew && <strong className="font-bold text-mark">{t("Baru ·")}{" "}</strong>}{hasDate && `${formatShortDate(t, localDay(new Date(createdAt)))}, `}{clockOf(t, createdAt)}</span>
    </span>
    </>
  );
  return (
    <li className="border-rule not-first:border-t">
      {url && url !== ROUTES.notifications ? <Link href={url} className={`group transition-colors hover:bg-ink/5 focus-visible:-outline-offset-4 active:bg-ink/10 ${ROW}`}>{text}<ChevronRight aria-hidden size={20} className="shrink-0 text-muted" /></Link> : <div className={ROW}>{text}</div>}
    </li>
  );
}

function List() {
  const t = useT();
  const { data, error, retry } = useLoad(fetchNotifications);
  // Penanda "Baru" tetap terlihat karena daftarnya sudah dimuat; angka di menu disegarkan saat pindah layar.
  useEffect(() => { if (data) markRead().catch(() => { /* dicoba lagi saat layar ini dibuka berikutnya */ }); }, [data]);
  if (error && !data) return <LoadError message={error.message} onRetry={retry} />;
  if (!data) return <ListSkeleton />;
  if (data.items.length === 0) return <Panel><EmptyState icon={Bell} title={t("Belum ada notifikasi")}>{t("Kabar pertama datang setelah ride berikutnya.")}</EmptyState></Panel>;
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
      <ul className="surface overflow-hidden">{items.map((item) => <Item key={item.id} item={item} hasDate={title === t(OLDER)} />)}</ul>
    </section>
  ));
}

/** Kotak notifikasi (FR-NTF-02) dan izin push di perangkat ini. */
export function NotificationsView() {
  return <div className="flex flex-col gap-8"><PushToggle /><List /></div>;
}
