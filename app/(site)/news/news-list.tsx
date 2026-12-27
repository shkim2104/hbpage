"use client";

import Link from "next/link";
import { EmptyMessage, Pagination, usePages } from "@/components/list-controls";
import { Photo } from "@/components/photo";
import type { News } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

/** 가장 최근 소식은 크게, 나머지는 여섯 개씩 보여 준다. */
export function NewsList({ news }: { news: News[] }) {
  const [latest, ...rest] = news;
  const { page, pageCount, setPage, pageItems } = usePages(rest, 6);
  if (!latest) return <EmptyMessage>아직 올라온 소식이 없습니다</EmptyMessage>;
  return (
    <>
      <Link href={`/news/${latest.id}`} className="featured-news">
        <Photo
          photo={latest.photo}
          caption={latest.photoCaption}
          sizes="(max-width: 760px) 100vw, 740px"
        />
        <div>
          <span className="news-card__category">{latest.category}</span>
          <h2>{latest.title}</h2>
          <p>{latest.summary}</p>
          <time>{formatDate(latest.date)}</time>
        </div>
      </Link>
      <ul className="news-grid">
        {pageItems.map((item) => (
          <li key={item.id}>
            <Link href={`/news/${item.id}`} className="news-card">
              <Photo photo={item.photo} />
              <span className="news-card__category">{item.category}</span>
              <h3>{item.title}</h3>
              <time>{formatDate(item.date)}</time>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />
    </>
  );
}
