"use client";

import { useState } from "react";
import {
  ALL,
  EmptyMessage,
  FilterBar,
  Pagination,
  usePages,
  YearSelect,
  yearsOf,
} from "@/components/list-controls";
import { Photo } from "@/components/photo";
import { GALLERY_CATEGORIES, type GalleryPhoto } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 10;
// 열 장이 네 칸 격자를 빈틈없이 채우는 배치. 사진이 모자라면 모두 같은 크기로 보여 준다.
const TILE_SIZES: Record<number, string> = {
  0: "is-large",
  3: "is-wide",
  8: "is-wide",
  9: "is-wide",
};

export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const years = yearsOf(photos);
  const [category, setCategory] = useState(ALL);
  const [year, setYear] = useState(years[0] ?? "");
  const filtered = photos.filter(
    (photo) => (category === ALL || photo.category === category) && photo.date.startsWith(year),
  );
  const { page, pageCount, setPage, pageItems } = usePages(filtered, PAGE_SIZE);

  return (
    <>
      <FilterBar
        label="사진 분류"
        options={GALLERY_CATEGORIES}
        value={category}
        onChange={(value) => {
          setCategory(value);
          setPage(1);
        }}
      >
        {years.length > 0 && (
          <YearSelect
            years={years}
            value={year}
            onChange={(value) => {
              setYear(value);
              setPage(1);
            }}
          />
        )}
      </FilterBar>
      {pageItems.length === 0 && (
        <EmptyMessage>
          {photos.length === 0 ? "아직 올린 사진이 없습니다" : "조건에 맞는 사진이 없습니다"}
        </EmptyMessage>
      )}
      <ul className="gallery">
        {pageItems.map((item, index) => (
          <li
            key={item.id}
            className={pageItems.length === PAGE_SIZE ? TILE_SIZES[index] : undefined}
          >
            <Photo photo={item.photo} sizes="(max-width: 760px) 50vw, 640px">
              <p className="gallery__caption">
                {item.title}
                <time>{formatDate(item.date)}</time>
              </p>
            </Photo>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />
    </>
  );
}
