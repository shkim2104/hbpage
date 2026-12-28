"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ALL,
  EmptyMessage,
  FilterBar,
  matches,
  Pagination,
  SearchField,
  usePages,
} from "@/components/list-controls";
import { CategoryTag } from "@/components/ui";
import { NOTICE_CATEGORIES, type NoticeSummary } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

export function NoticeList({ notices }: { notices: NoticeSummary[] }) {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const { page, pageCount, setPage, pageItems } = usePages(
    notices.filter(
      (notice) =>
        (category === ALL || notice.category === category) && matches(notice.title, query),
    ),
    10,
  );

  // 상단의 검색 단추(/notice#search)로 오면 바로 입력할 수 있게 한다.
  useEffect(() => {
    const focusSearch = () => {
      if (window.location.hash === "#search") searchRef.current?.focus();
    };
    focusSearch();
    window.addEventListener("hashchange", focusSearch);
    return () => window.removeEventListener("hashchange", focusSearch);
  }, []);

  return (
    <div id="search" className="notice-list">
      <FilterBar
        label="공지 분류"
        options={NOTICE_CATEGORIES}
        value={category}
        onChange={(value) => {
          setCategory(value);
          setPage(1);
        }}
      >
        <SearchField
          ref={searchRef}
          label="공지 제목 검색"
          placeholder="검색어를 입력하세요"
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
      </FilterBar>
      <table className="table">
        <thead>
          <tr>
            <th className="is-center notice-list__number">번호</th>
            <th className="notice-list__category">분류</th>
            <th>제목</th>
            <th className="notice-list__author">작성자</th>
            <th className="notice-list__date">날짜</th>
          </tr>
        </thead>
        <tbody>
          {pageItems.map((notice) => (
            <tr key={notice.id} className={notice.pinned ? "is-pinned" : undefined}>
              <td className="is-center is-muted notice-list__number">
                {notice.pinned ? "고정" : notice.id}
              </td>
              <td className="notice-list__category">
                <CategoryTag>{notice.category}</CategoryTag>
              </td>
              <td className="is-title">
                <Link href={`/notice/${notice.id}`}>{notice.title}</Link>
              </td>
              <td className="is-muted notice-list__author">{notice.author}</td>
              <td className="is-muted notice-list__date">{formatDate(notice.date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {pageItems.length === 0 && (
        <EmptyMessage>
          {notices.length === 0 ? "아직 올린 공지가 없습니다" : "조건에 맞는 공지가 없습니다"}
        </EmptyMessage>
      )}
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />
    </div>
  );
}
