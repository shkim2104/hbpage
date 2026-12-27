"use client";

import { useState, useTransition } from "react";
import { ALL, EmptyMessage, FilterBar } from "@/components/list-controls";
import {
  formatDateTime,
  formatShortDateTime,
  STATUS_LABELS,
  type Application,
  type ApplicationStatus,
} from "@/lib/recruitment";
import { deleteApplications, updateStatus } from "../../../actions";
import { StatusBadge, TableScroll } from "../../admin-ui";

const STATUSES = Object.entries(STATUS_LABELS) as [ApplicationStatus, string][];
const TONES: Partial<Record<ApplicationStatus, "good" | "bad">> = {
  accepted: "good",
  rejected: "bad",
};

function StatusButtons({ application }: { application: Application }) {
  const [pending, startTransition] = useTransition();
  return (
    <div
      className="status-buttons"
      role="group"
      aria-label={`${application.name} 심사 상태`}
      aria-busy={pending}
    >
      {STATUSES.map(([value, label]) => (
        <button
          key={value}
          type="button"
          className="chip"
          aria-pressed={value === application.status}
          disabled={pending}
          onClick={() => {
            if (value !== application.status)
              startTransition(() => updateStatus(application.id, value));
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** 왼쪽에서 지원자를 고르면 오른쪽에 답변과 심사 상태가 나온다. */
export function ApplicationsPanel({ applications }: { applications: Application[] }) {
  const [filter, setFilter] = useState(ALL);
  const [selectedId, setSelectedId] = useState(applications[0]?.id);
  const filtered = applications.filter(
    ({ status }) => filter === ALL || STATUS_LABELS[status] === filter,
  );
  const selected = applications.find(({ id }) => id === selectedId);

  return (
    <div className="admin-grid admin-grid--detail">
      <section className="panel" aria-label="지원서 목록">
        <FilterBar
          label="심사 상태"
          options={STATUSES.map(([, label]) => label)}
          value={filter}
          onChange={setFilter}
        />
        <TableScroll label="지원서 표">
          <table className="table">
            <thead>
              <tr>
                <th>이름</th>
                <th>학번</th>
                <th>학부와 학년</th>
                <th>접수 시각</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((application) => (
                <tr
                  key={application.id}
                  className={application.id === selectedId ? "is-selected" : undefined}
                >
                  <td>
                    <button
                      type="button"
                      className="table__select"
                      aria-pressed={application.id === selectedId}
                      onClick={() => setSelectedId(application.id)}
                    >
                      {application.name}
                    </button>
                  </td>
                  <td>{application.student_id}</td>
                  <td>{application.answers.find(({ id }) => id === "major")?.value || "-"}</td>
                  <td>{formatShortDateTime(application.created_at)}</td>
                  <td>
                    <StatusBadge tone={TONES[application.status]}>
                      {STATUS_LABELS[application.status]}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
        {filtered.length === 0 && <EmptyMessage>해당하는 지원서가 없습니다</EmptyMessage>}
      </section>

      <section className="panel" aria-label="지원자 정보" aria-live="polite">
        {selected ? (
          <>
            <div className="panel__head">
              <h2>{selected.name}</h2>
            </div>
            <StatusButtons key={selected.id} application={selected} />
            <dl className="answers">
              <div>
                <dt>연락처</dt>
                <dd>{selected.phone}</dd>
              </div>
              <div>
                <dt>이메일</dt>
                <dd>{selected.email}</dd>
              </div>
              <div>
                <dt>접수 시각</dt>
                <dd>{formatDateTime(selected.created_at)}</dd>
              </div>
              {selected.answers.map((answer) => (
                <div key={answer.id}>
                  <dt>{answer.label}</dt>
                  <dd>{answer.value || "답변 없음"}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className="panel__note">지원자를 고르면 답변이 여기에 나옵니다</p>
        )}
      </section>
    </div>
  );
}

export function DeleteApplicationsButton({
  recruitmentId,
  count,
}: {
  recruitmentId: string;
  count: number;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className="button button--danger"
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
