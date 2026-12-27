"use client";

import { useState } from "react";
import { ALL, EmptyMessage, FilterBar, matches, SearchField } from "@/components/list-controls";
import { CategoryTag } from "@/components/ui";
import type { NoticeSummary } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import { RowActions, Switch, TableScroll } from "../admin-ui";

export function NoticeTable({
  notices,
  bannerIds,
}: {
  notices: NoticeSummary[];
  bannerIds: number[];
}) {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const filtered = notices.filter(
    (notice) => (category === ALL || notice.category === category) && matches(notice.title, query),
  );
  return (
    <section className="panel" aria-label="공지 목록">
      <FilterBar
        label="공지 분류"
        options={["공지", "모집", "경기", "이벤트"]}
        value={category}
        onChange={setCategory}
      >
        <SearchField
          label="공지 제목 검색"
          placeholder="검색어를 입력하세요"
          value={query}
          onChange={setQuery}
        />
      </FilterBar>
      <TableScroll label="공지 표">
        <table className="table">
          <thead>
            <tr>
              <th>분류</th>
              <th>제목</th>
              <th>날짜</th>
              <th>배너에 표시</th>
              <th>목록 맨 위 고정</th>
              <th>
                <span className="sr-only">관리</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((notice) => (
              <tr key={notice.id}>
                <td>
                  <CategoryTag>{notice.category}</CategoryTag>
                </td>
                <td className="is-title">{notice.title}</td>
                <td>{formatDate(notice.date)}</td>
                <td>
                  <Switch
                    label={`${notice.title} 배너에 표시`}
                    checked={bannerIds.includes(notice.id)}
                  />
                </td>
                <td>
                  <Switch label={`${notice.title} 맨 위 고정`} checked={notice.pinned} />
                </td>
                <td>
                  <RowActions target={notice.title} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
      {filtered.length === 0 && <EmptyMessage>조건에 맞는 공지가 없습니다</EmptyMessage>}
    </section>
  );
}
