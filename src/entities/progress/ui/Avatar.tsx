"use client";

import { useId } from "react";
import { useT } from "@/shared/i18n";
import { TIER_NAMES } from "../config/tiers";
import type { Gender } from "../model/types";

const [SKIN, SHADE, HAIR, LENS, GOLD] = ["var(--c-avatar-skin)", "var(--c-avatar-shade)", "var(--c-avatar-hair)", "var(--c-avatar-lens)", "var(--c-avatar-gold)"];
const [INK, GROUND, SUN] = ["var(--c-ink)", "var(--c-ground)", "var(--c-zone-3)"];
const line = { fill: "none", strokeLinecap: "round" } as const;

const SHIRTS = ["var(--c-zone-1)", "var(--c-zone-1)", "var(--c-zone-2)", INK, INK, GOLD];

function Hair({ gender }: { gender: Gender }) {
  return <path fill={HAIR} d={gender === "wanita" ? "M40 56Q38 28 60 28Q82 28 80 56Q76 44 66 42Q52 46 40 56Z" : "M41 50Q38 28 60 27Q82 28 79 50Q76 42 70 40Q58 44 48 40Q43 43 41 50Z"} />;
}

/** Tier 2–4 helm berlubang, tier 5–6 helm aero. */
function Helmet({ tier }: { tier: number }) {
  const isTop = tier === 6;
  return (
    <>
      {tier >= 5 ? (
        <><path d="M38 48Q36 21 61 20Q86 20 84 46L82 49Q60 42 38 48Z" fill={isTop ? GOLD : INK} /><path d="M46 40Q60 26 78 38" stroke={isTop ? GROUND : SUN} strokeWidth={3.5} {...line} /></>
      ) : (
        <><path d="M38 48Q38 22 60 22Q82 22 82 48Q60 41 38 48Z" fill="var(--c-zone-2)" /><path d="M50 27Q46 33 46 41M60 25V39M70 27Q74 33 74 41" stroke={GROUND} strokeWidth={3.2} {...line} /></>
      )}
      <path d="M42 50Q46 72 58 80M78 50Q74 72 62 80" stroke={LENS} strokeWidth={1.6} fill="none" />
    </>
  );
}

function Jersey({ tier }: { tier: number }) {
  const trim = tier === 6 ? GROUND : tier >= 4 ? SUN : GROUND;
  return (
    <>
      <path d="M16 124Q18 92 46 88L74 88Q102 92 104 124Z" fill={SHIRTS[tier - 1]} />
      {tier >= 3 && <path d="M60 92V122" stroke={trim} strokeWidth={2.5} />}
      {tier >= 4 && <path d="M20 106Q60 116 100 106L101 113Q60 123 19 113Z" fill={trim} />}
      {tier >= 5 && <path d="M31 93L24 122M89 93L96 122" stroke={trim} strokeWidth={4} />}
      <path d="M51 74h18v13q-9 9 -18 0Z" fill={SHADE} />
      {tier >= 3 && <path d="M47 87q13 11 26 0l2 5q-15 11 -30 0Z" fill={trim} />}
    </>
  );
}

/** Avatar tier 1–6 (FR-GAM-02), digambar dengan kode; warnanya dari token. `className` mengatur ukurannya. */
export function Avatar({ tier, gender, className }: { tier: number; gender: Gender; className: string }) {
  const t = useT();
  const clip = useId();
  const isTop = tier === 6;
  return (
    <svg role="img" aria-label={t("Avatar tier {tier}: {name}", { tier, name: t(TIER_NAMES[tier - 1]) ?? "" })} viewBox="0 0 120 120" className={`shrink-0 ${className}`}>
      <defs><clipPath id={clip}><circle cx="60" cy="60" r="55" /></clipPath></defs>
      <circle cx="60" cy="60" r="55" fill="var(--c-field)" />
      <g clipPath={`url(#${clip})`}>
        {isTop && <circle cx="60" cy="52" r="42" fill={SUN} opacity={0.35} />}
        {gender === "wanita" && <path d="M41 44Q36 74 45 84L75 84Q84 74 79 44Z" fill={HAIR} />}
        <Jersey tier={tier} />
        <path d="M42 50Q42 80 60 80Q78 80 78 50Q78 32 60 32Q42 32 42 50Z" fill={SKIN} />
        <path d="M53 69Q60 74 67 69" stroke={HAIR} strokeWidth={2.4} {...line} />
        {tier >= 4 ? (
          <><path d="M42 52H78L76 61Q68 65 62 58H58Q52 65 44 61Z" fill={LENS} /><path d="M47 55h7" stroke={isTop ? SUN : "var(--c-face)"} strokeWidth={2} {...line} /></>
        ) : (
          <g fill={HAIR}><circle cx="52" cy="57" r="2.4" /><circle cx="68" cy="57" r="2.4" /></g>
        )}
        {tier >= 2 ? <Helmet tier={tier} /> : <Hair gender={gender} />}
      </g>
      <circle cx="60" cy="60" r="55" fill="none" stroke={isTop ? GOLD : "var(--c-rule)"} strokeWidth={isTop ? 4 : 2} />
    </svg>
  );
}
