"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { fetchNotifications, markRead, type NotificationItem } from "@/entities/notification";
import { PushToggle } from "@/features/push-subscribe";
import { ROUTES } from "@/shared/config";
import { useLoad } from "@/shared/lib";
import { LoadError } from "@/shared/ui";
import { formatTime } from "../lib/format-time";

const ROW = "flex min-h-14 items-center gap-3 px-4 py-3";

function Item({ item: { title, body, url, createdAt, isNew } }: { item: NotificationItem }) {
  const text = (
    <span className="min-w-0 flex-1 wrap-anywhere">
      <span className="block font-data text-2xl leading-tight font-semibold group-hover:underline">{title}</span>
      <span className="mt-1 block max-w-prose text-lg">{body}</span>
      <span className="mt-1 block text-base text-muted">{isNew && <strong className="font-semibold text-ink">Baru · </strong>}{formatTime(createdAt)}</span>
    </span>
  );
  return (
    <li className={`border-rule not-first:border-t ${isNew ? "shadow-[inset_4px_0_0_var(--color-ink)]" : ""}`}>
      {url && url !== ROUTES.notifications ? <Link href={url} className={`group hover:bg-ground focus-visible:-outline-offset-4 ${ROW}`}>{text}<ChevronRight aria-hidden size={20} className="shrink-0 text-muted" /></Link> : <div className={ROW}>{text}</div>}
    </li>
  );
}

function List() {
  const { data, error, retry } = useLoad(fetchNotifications);
  // Penanda "Baru" tetap terlihat karena daftarnya sudah dimuat; angka di menu disegarkan saat pindah layar.
  useEffect(() => { if (data) markRead().catch(() => { /* dicoba lagi saat layar ini dibuka berikutnya */ }); }, [data]);
  if (error && !data) return <LoadError message={error.message} onRetry={retry} />;
  if (!data) return <div role="status" aria-label="Memuat" className="flex flex-col gap-4"><div className="h-24 border border-rule bg-field" /><div className="h-24 border border-rule bg-field" /></div>;
  if (data.items.length === 0) return <p className="border border-rule bg-field px-4 py-3 text-lg">Belum ada notifikasi. Kabar pertama datang setelah ride berikutnya.</p>;
  return <ul className="border border-rule bg-field">{data.items.map((item) => <Item key={item.id} item={item} />)}</ul>;
}

/** Kotak notifikasi (FR-NTF-02) dan izin push di perangkat ini. */
export function NotificationsView() {
  return <div className="mt-6 flex flex-col gap-6"><PushToggle /><List /></div>;
}
