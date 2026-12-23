import { Badge } from "@/shared/ui";
import { ASSESSMENT_LABELS } from "../config/labels";
import type { Label } from "../model/types";

export function AssessmentBadge({ label }: { label: Label }) {
  const { text, icon } = ASSESSMENT_LABELS[label];
  return <Badge icon={icon}>{text}</Badge>;
}
