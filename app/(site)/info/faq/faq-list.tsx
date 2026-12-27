"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { ALL, EmptyMessage, FilterBar, matches, SearchField } from "@/components/list-controls";
import type { Faq, FaqCategory } from "@/lib/content/types";

const CATEGORIES: FaqCategory[] = ["가입", "활동", "경기"];

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const filtered = faqs.filter(
    (faq) =>
      (category === ALL || faq.category === category) &&
      matches(`${faq.question} ${faq.answer}`, query),
  );
  return (
    <>
      <FilterBar label="질문 분류" options={CATEGORIES} value={category} onChange={setCategory}>
        <SearchField
          label="질문 검색"
          placeholder="검색어를 입력하세요"
          value={query}
          onChange={setQuery}
        />
      </FilterBar>
      {filtered.length === 0 && <EmptyMessage>조건에 맞는 질문이 없습니다</EmptyMessage>}
      <div className="faq-list">
        {filtered.map((faq) => (
          <details key={faq.id} open={faq.id === faqs[0].id}>
            <summary>
              {faq.question}
              <ChevronDownIcon />
            </summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
    </>
  );
}
