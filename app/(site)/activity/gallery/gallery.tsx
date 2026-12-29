"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { StackIcon } from "@/components/icons";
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
import { GALLERY_CATEGORIES, postTitle, type GalleryPost } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import { PostDialog } from "./post-dialog";

/**
 * 갤러리 피드. 대표 사진을 세 칸 격자로 보여 주고, 누르면 게시물을 크게 띄운다(post-dialog.tsx).
 *
 * 어떤 게시물이 열렸는지는 주소의 #post-번호로 정한다.
 *   - 휴대폰의 뒤로 가기를 누르면 갤러리를 떠나지 않고 게시물만 닫힌다.
 *   - 주소를 복사해 보내면 받은 사람에게 그 게시물이 바로 열린다.
 */
const PAGE_SIZE = 12;

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("hashchange", onChange);
  };
};

/** 주소를 바꾸고 화면에 알린다. pushState와 replaceState는 브라우저가 따로 알려 주지 않는다. */
const changeUrl = (method: "pushState" | "replaceState", url: string) => {
  window.history[method](null, "", url);
  window.dispatchEvent(new Event("hashchange"));
};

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

  // 서버는 주소의 # 뒤를 모르므로 처음에는 닫힌 채로 그린다.
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
  const opened = posts.find((post) => hash === `#post-${post.id}`);
  const openedHere = useRef(false);

  const close = () => {
    // 피드에서 눌러 열었으면 뒤로 가서 방문 기록을 남기지 않고, 받은 주소로 바로 열었으면 # 뒤만 지운다.
    if (openedHere.current) window.history.back();
    else changeUrl("replaceState", window.location.pathname);
    openedHere.current = false;
  };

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
          {posts.length === 0 ? "아직 올린 사진이 없습니다" : "조건에 맞는 사진이 없습니다"}
        </EmptyMessage>
      )}
      <ul className="gallery">
        {pageItems.map((post) => (
          <li key={post.id}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${postTitle(post)}, ${formatDate(post.date)}, 사진 ${post.photos.length}장`}
              onClick={() => {
                openedHere.current = true;
                changeUrl("pushState", `#post-${post.id}`);
              }}
            >
              <Photo
                photo={{ src: post.photos[0].src, alt: "" }}
                sizes="(max-width: 760px) 34vw, 420px"
              >
                {post.photos.length > 1 && (
                  <span className="photo-count">
                    <StackIcon />
                    {post.photos.length}
                  </span>
                )}
                <span className="gallery__caption">
                  {postTitle(post)}
                  <time>{formatDate(post.date)}</time>
                </span>
              </Photo>
            </button>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />
      {opened && <PostDialog key={opened.id} post={opened} onClose={close} />}
    </>
  );
}
