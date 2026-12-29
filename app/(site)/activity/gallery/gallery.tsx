"use client";

import Image from "next/image";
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
import { PostDay } from "@/components/post-day";
import { GALLERY_CATEGORIES, postTitle, type GalleryPost } from "@/lib/content/types";
import { PhotoViewer } from "./photo-viewer";

/**
 * 갤러리 연표. 가운데 실밥을 따라 게시물이 날짜순으로 좌우에 번갈아 놓인다.
 * 좌우 배치와 실밥 그림은 모두 CSS가 한다(app/pages.css의 .seam).
 *
 * 누르면 달라지는 순서
 *   1. 접힌 게시물의 대표 사진을 누르면 그 자리에서 글과 나머지 사진이 펼쳐진다.
 *   2. 펼친 뒤에 사진을 누르면 잘리지 않은 전체 사진을 크게 본다(photo-viewer.tsx).
 *   글도 없고 사진도 한 장이면 펼칠 것이 없으므로 처음부터 2번으로 간다.
 */
const PAGE_SIZE = 12;

function Stop({ post }: { post: GalleryPost }) {
  const [unfolded, setUnfolded] = useState(false);
  // 크게 보고 있는 사진의 순서. 닫혀 있으면 null
  const [viewing, setViewing] = useState<number | null>(null);
  const title = postTitle(post);
  const count = post.photos.length;
  const foldable = count > 1 || post.body !== "";
  const open = unfolded || !foldable;

  return (
    <li>
      <PostDay date={post.date} category={post.category} />
      <button
        type="button"
        className="seam__cover"
        aria-label={open ? `${title} 1번째 사진 크게 보기` : `${title} 펼치기, 사진 ${count}장`}
        onClick={() => (open ? setViewing(0) : setUnfolded(true))}
      >
        <Photo
          photo={{ src: post.photos[0].src, alt: "" }}
          sizes="(max-width: 760px) 82vw, 560px"
        />
      </button>
      <h2>{title}</h2>
      {unfolded && post.body && <p className="seam__body">{post.body}</p>}
      {unfolded && count > 1 && (
        <ul className="seam__strip" aria-label="나머지 사진">
          {post.photos.slice(1).map((photo, position) => (
            <li key={photo.path}>
              <button
                type="button"
                aria-label={`${position + 2}번째 사진 크게 보기`}
                onClick={() => setViewing(position + 1)}
              >
                <Image src={photo.src} alt="" fill sizes="(max-width: 760px) 82vw, 560px" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {unfolded && count > 2 && (
        <p className="seam__hint">옆으로 넘기면 {count - 1}장을 모두 볼 수 있습니다</p>
      )}
      {foldable && (
        <button
          type="button"
          className="seam__toggle"
          aria-expanded={unfolded}
          onClick={() => setUnfolded(!unfolded)}
        >
          {unfolded ? "접기" : `사진 ${count}장 펼치기`}
        </button>
      )}
      {viewing !== null && (
        <PhotoViewer post={post} start={viewing} onClose={() => setViewing(null)} />
      )}
    </li>
  );
}

export function Gallery({ posts }: { posts: GalleryPost[] }) {
  const years = yearsOf(posts);
  const [category, setCategory] = useState(ALL);
  const [year, setYear] = useState(years[0] ?? "");
  const { page, pageCount, setPage, pageItems } = usePages(
    posts.filter(
      (post) => (category === ALL || post.category === category) && post.date.startsWith(year),
    ),
    PAGE_SIZE,
  );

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
      {pageItems.length === 0 ? (
        <EmptyMessage>
          {posts.length === 0 ? "아직 올린 사진이 없습니다" : "조건에 맞는 사진이 없습니다"}
        </EmptyMessage>
      ) : (
        <ol className="seam">
          {pageItems.map((post) => (
            <Stop key={post.id} post={post} />
          ))}
        </ol>
      )}
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />
    </>
  );
}
