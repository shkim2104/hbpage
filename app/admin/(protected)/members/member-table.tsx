"use client";

import { useState, useTransition } from "react";
import {
  ALL,
  EmptyMessage,
  FilterBar,
  matches,
  Pagination,
  SearchField,
  usePages,
} from "@/components/list-controls";
import { formatDate } from "@/lib/format";
import { setAdmin } from "../../actions";
import { StatusBadge, TableScroll } from "../admin-ui";

export type Member = {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  lastLoginAt: string | null;
  isAdmin: boolean;
  isMe: boolean;
};

const kindOf = (member: Member) => (member.isAdmin ? "관리자" : "일반 회원");

function confirmMessage({ name, email, isAdmin, isMe }: Member) {
  if (!isAdmin) {
    return `${name}(${email}) 님을 관리자로 등록할까요?\n지원서와 회원 목록의 개인정보를 볼 수 있게 됩니다.`;
  }
  return isMe
    ? "내 관리자 권한을 내려놓을까요?\n관리자 화면에서 바로 나가며, 다른 관리자만 되돌릴 수 있습니다."
    : `${name}(${email}) 님의 관리자 권한을 뺄까요?`;
}

export function MemberTable({ members }: { members: Member[] }) {
  const [filter, setFilter] = useState(ALL);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const toggle = (member: Member) => {
    if (!confirm(confirmMessage(member))) return;
    setMessage("");
    startTransition(async () => {
      const result = await setAdmin(member.id, !member.isAdmin);
      if (result) setMessage(result.message);
    });
  };
  const { page, pageCount, setPage, pageItems } = usePages(
    members.filter(
      (member) =>
        (filter === ALL || kindOf(member) === filter) &&
        matches(`${member.name} ${member.email}`, query),
    ),
    10,
  );
  return (
    <section className="panel" aria-label="회원 목록">
      <FilterBar
        label="회원 구분"
        options={["관리자", "일반 회원"]}
        value={filter}
        onChange={setFilter}
      >
        <SearchField
          label="회원 검색"
          placeholder="이름이나 이메일"
          value={query}
          onChange={setQuery}
        />
      </FilterBar>
      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
      <TableScroll label="회원 표">
        <table className="table">
          <thead>
            <tr>
              <th>이름</th>
              <th>이메일</th>
              <th>가입한 날</th>
              <th>마지막 로그인</th>
              <th>구분</th>
              <th>관리자로 등록</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((member) => (
              <tr key={member.id}>
                <td className="is-title">
                  {member.name}
                  {member.isMe && <span className="field__optional">나</span>}
                </td>
                <td>{member.email}</td>
                <td>{formatDate(member.joinedAt)}</td>
                <td>{member.lastLoginAt ? formatDate(member.lastLoginAt) : "-"}</td>
                <td>
                  <StatusBadge tone={member.isAdmin ? "good" : undefined}>
                    {kindOf(member)}
                  </StatusBadge>
                </td>
                <td>
                  <input
                    type="checkbox"
                    role="switch"
                    className="switch"
                    aria-label={`${member.name} 관리자로 등록`}
                    checked={member.isAdmin}
                    disabled={pending}
                    onChange={() => toggle(member)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
      {pageItems.length === 0 && <EmptyMessage>조건에 맞는 회원이 없습니다</EmptyMessage>}
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />
    </section>
  );
}
