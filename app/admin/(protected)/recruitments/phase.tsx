import { getPhase, type Recruitment } from "@/lib/recruitment";
import { StatusBadge } from "../admin-ui";

const PHASE_LABELS = { upcoming: "시작 전", open: "모집 중", closed: "마감" };

export function PhaseBadge({ recruitment }: { recruitment: Recruitment }) {
  if (!recruitment.is_published) return <StatusBadge>비공개</StatusBadge>;
  const phase = getPhase(recruitment);
  return (
    <StatusBadge tone={phase === "open" ? "good" : undefined}>{PHASE_LABELS[phase]}</StatusBadge>
  );
}
