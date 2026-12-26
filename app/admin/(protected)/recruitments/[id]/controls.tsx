"use client";

import { useTransition } from "react";
import { STATUS_LABELS, type ApplicationStatus } from "@/lib/recruitment";
import { deleteApplications, updateStatus } from "../../../actions";

export function StatusSelect(props: { applicationId: string; name: string; status: ApplicationStatus }) {
  const [pending, startTransition] = useTransition();
  return (
    <select
      aria-label={`${props.name} 심사 상태`}
      value={props.status}
      disabled={pending}
      onChange={(e) => {
        const status = e.target.value;
        startTransition(() => updateStatus(props.applicationId, status));
      }}
    >
      {Object.entries(STATUS_LABELS).map(([value, label]) => (
        <option key={value} value={value}>{label}</option>
      ))}
    </select>
  );
}

export function DeleteApplicationsButton({ recruitmentId, count }: { recruitmentId: string; count: number }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      className="button danger"
      disabled={pending || count === 0}
      onClick={() => {
        if (confirm(`지원서 ${count}건을 모두 삭제합니다. 되돌릴 수 없습니다.`)) {
          startTransition(() => deleteApplications(recruitmentId));
        }
      }}
    >
      지원서 모두 삭제
    </button>
  );
}
