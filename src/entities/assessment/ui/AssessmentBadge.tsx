"use client";

import { useT } from "@/shared/i18n";
import { Badge } from "@/shared/ui";
import { ASSESSMENT_LABELS } from "../config/labels";
import type { Label } from "../model/types";

export function AssessmentBadge({ label }: { label: Label }) {
  const t = useT();
  const { text, icon } = ASSESSMENT_LABELS[label];
  return <Badge icon={icon}>{t(text)}</Badge>;
}
