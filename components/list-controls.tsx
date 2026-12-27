"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "./icons";

export const ALL = "전체";

export function FilterBar(props: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="filter-bar">
      <div className="filter-bar__chips" role="group" aria-label={props.label}>
        {[ALL, ...props.options].map((option) => (
          <button
            key={option}
            type="button"
            className="chip"
            aria-pressed={option === props.value}
            onClick={() => props.onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {props.children && <div className="filter-bar__side">{props.children}</div>}
    </div>
  );
}

export function SearchField({
  ref,
  ...props
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  ref?: React.Ref<HTMLInputElement>;
}) {
  return (
    <div className="search-field">
      <input
        ref={ref}
        type="search"
        className="input"
        aria-label={props.label}
        placeholder={props.placeholder}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
      />
      <SearchIcon />
    </div>
  );
}

export function YearSelect(props: {
  years: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <select
      className="input year-select"
      aria-label="연도"
      value={props.value}
      onChange={(event) => props.onChange(event.target.value)}
    >
      {props.years.map((year) => (
        <option key={year} value={year}>
          {year}년
        </option>
      ))}
    </select>
  );
}

export const matches = (text: string, query: string) =>
  text.toLowerCase().includes(query.trim().toLowerCase());

/** 최근 연도가 앞에 오는 중복 없는 연도 목록 */
export const yearsOf = (items: { date: string }[]) =>
  [...new Set(items.map(({ date }) => date.slice(0, 4)))].sort().reverse();

export function usePages<T>(items: T[], size: number) {
  const [requested, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  // 필터로 목록이 줄면 마지막 쪽을 넘지 않게 한다.
  const page = Math.min(requested, pageCount);
  return { page, pageCount, setPage, pageItems: items.slice((page - 1) * size, page * size) };
}

export function Pagination(props: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  const { page, pageCount, onChange } = props;
  const first = Math.max(1, Math.min(page - 2, pageCount - 4));
  const pages = Array.from({ length: Math.min(5, pageCount) }, (_, index) => first + index);
  return (
    <nav className="pagination" aria-label="쪽 이동">
      <button
        type="button"
        aria-label="이전 쪽"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeftIcon />
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          aria-label={`${number}쪽`}
          aria-current={number === page ? "page" : undefined}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        aria-label="다음 쪽"
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRightIcon />
      </button>
    </nav>
  );
}

export function EmptyMessage({ children }: { children: React.ReactNode }) {
  return (
    <p className="empty-message" role="status">
      {children}
    </p>
  );
}
