"use client";

import { useState } from "react";
import {
  ALL,
  EmptyMessage,
  FilterBar,
  matches,
  Pagination,
  SearchField,
  usePages,
} from "@/components/list-controls";
import type { Member } from "@/lib/content/admin";
import { formatDate } from "@/lib/format";
import { StatusBadge, Switch, TableScroll } from "../admin-ui";

const kindOf = (member: Member) => (member.isAdmin ? "관리자" : "일반 회원");

export function MemberTable({ members }: { members: Member[] }) {
  const [filter, setFilter] = useState(ALL);
  const [query, setQuery] = useState("");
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
                <td>{formatDate(member.lastLoginAt)}</td>
                <td>
                  <StatusBadge tone={member.isAdmin ? "good" : undefined}>
                    {kindOf(member)}
                  </StatusBadge>
                </td>
                <td>
                  <Switch label={`${member.name} 관리자로 등록`} checked={member.isAdmin} />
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
