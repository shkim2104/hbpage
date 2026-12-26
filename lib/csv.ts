import { STATUS_LABELS, formatDateTime, type Application } from "./recruitment";

function cell(value: string) {
  // 엑셀이 지원자가 쓴 글을 수식으로 실행하지 않게 막는다.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function toCsv(applications: Application[]) {
  // 접수 도중 질문이 바뀌었어도 받은 답변이 빠지지 않게 모든 질문을 모은다.
  const questions = new Map<string, string>();
  for (const { answers } of applications) {
    for (const { id, label } of answers) questions.set(id, label);
  }
  const rows = [
    ["접수 시각", "상태", "이름", "학번", "연락처", "이메일", ...questions.values()],
    ...applications.map((a) => [
      formatDateTime(a.created_at),
      STATUS_LABELS[a.status],
      a.name,
      a.student_id,
      a.phone,
      a.email,
      ...[...questions.keys()].map((id) => a.answers.find((x) => x.id === id)?.value ?? ""),
    ]),
  ];
  // BOM이 있어야 엑셀에서 한글이 깨지지 않는다.
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
}
