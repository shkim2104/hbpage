"use client";

import { useState } from "react";
import { ALL, FilterBar } from "@/components/list-controls";
import type { Inquiry } from "@/lib/content/admin";
import { formatDate, formatMonthDay } from "@/lib/format";
import { DisabledSave, Panel, StatusBadge, TableScroll } from "../admin-ui";

const statusOf = (inquiry: Inquiry) => (inquiry.answered ? "답변 완료" : "답변 전");

export function InquiryInbox({ inquiries }: { inquiries: Inquiry[] }) {
  const [filter, setFilter] = useState(ALL);
  const [selectedId, setSelectedId] = useState(inquiries[0]?.id);
  const selected = inquiries.find(({ id }) => id === selectedId);
  return (
    <div className="admin-grid admin-grid--inbox">
      <section className="panel" aria-label="문의 목록">
        <FilterBar
          label="답변 상태"
          options={["답변 전", "답변 완료"]}
          value={filter}
          onChange={setFilter}
        />
        <TableScroll label="문의 표">
          <table className="table">
            <thead>
              <tr>
                <th>상태</th>
                <th>종류</th>
                <th>제목</th>
                <th>보낸 사람</th>
                <th>날짜</th>
              </tr>
            </thead>
            <tbody>
              {inquiries
                .filter((inquiry) => filter === ALL || statusOf(inquiry) === filter)
                .map((inquiry) => (
                  <tr
                    key={inquiry.id}
                    className={inquiry.id === selectedId ? "is-selected" : undefined}
                  >
                    <td>
                      <StatusBadge tone={inquiry.answered ? undefined : "bad"}>
                        {statusOf(inquiry)}
                      </StatusBadge>
                    </td>
                    <td>{inquiry.kind}</td>
                    <td>
                      <button
                        type="button"
                        className="table__select"
                        aria-pressed={inquiry.id === selectedId}
                        onClick={() => setSelectedId(inquiry.id)}
                      >
                        {inquiry.title}
                      </button>
                    </td>
                    <td>{inquiry.sender}</td>
                    <td>{formatMonthDay(inquiry.date)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </TableScroll>
      </section>
      {selected && (
        <Panel title={selected.title}>
          <p className="panel__note">
            {selected.sender}, {selected.email}, {formatDate(selected.date)}
          </p>
          <p className="inquiry-body">{selected.body}</p>
          <div className="form-grid">
            <label className="field is-full">
              <span className="field__label">메모</span>
              <textarea className="input" placeholder="임원진끼리 볼 메모를 적으세요" />
            </label>
            <button type="button" className="button button--outline" disabled>
              답변 완료로 표시
            </button>
            <DisabledSave>이메일로 답하기</DisabledSave>
          </div>
        </Panel>
      )}
    </div>
  );
}
