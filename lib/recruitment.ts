export type QuestionType = "short" | "long" | "select";

export type Question = {
  id: string;
  label: string;
  type: QuestionType;
  required: boolean;
  options: string[];
};

export type Recruitment = {
  id: string;
  title: string;
  description: string;
  opens_at: string;
  closes_at: string;
  retention_days: number;
  questions: Question[];
  is_published: boolean;
};

export type ApplicationStatus = "received" | "hold" | "accepted" | "rejected";

export type Application = {
  id: string;
  name: string;
  student_id: string;
  phone: string;
  email: string;
  answers: { id: string; label: string; value: string }[];
  status: ApplicationStatus;
  created_at: string;
};

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  received: "접수",
  hold: "보류",
  accepted: "합격",
  rejected: "불합격",
};

export type Phase = "upcoming" | "open" | "closed";

export function getPhase(r: Pick<Recruitment, "opens_at" | "closes_at">): Phase {
  const now = Date.now();
  if (now < Date.parse(r.opens_at)) return "upcoming";
  return now < Date.parse(r.closes_at) ? "open" : "closed";
}

const dateTimeFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatDateTime(iso: string) {
  return dateTimeFormat.format(new Date(iso));
}

/** 표에 넣는 짧은 한국 시각. 예: 2026.03.02 09:00 */
export function formatShortDateTime(iso: string) {
  return toKstInput(iso).replaceAll("-", ".").replace("T", " ");
}

/** datetime-local 입력값(한국 시간)과 DB 시각을 서로 바꾼다. */
export function toKstInput(iso: string) {
  return new Date(Date.parse(iso) + 9 * 60 * 60 * 1000).toISOString().slice(0, 16);
}

export function fromKstInput(value: string) {
  const date = new Date(`${value}:00+09:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
