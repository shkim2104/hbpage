"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/icons";
import { CategoryTag } from "@/components/ui";
import { postTitle, type GalleryPost } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

/**
 * 게시물 하나를 크게 보여 주는 창. 사진을 옆으로 넘기고, 제목과 내용을 읽는다.
 *
 * 넘기기: 사진들이 옆으로 늘어선 줄을 CSS가 한 장씩 멈추게 한다(scroll-snap).
 *   휴대폰은 손가락으로 밀고, 컴퓨터는 화살표 단추나 방향키를 쓴다. 모두 같은 줄을 움직이고,
 *   몇 번째인지는 줄이 움직인 거리로 계산한다.
 * 닫기: X, Esc, 창 바깥 누르기는 모두 dialog의 close를 거쳐 onClose로 모인다.
 */
export function PostDialog({ post, onClose }: { post: GalleryPost; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const title = postTitle(post);
  const count = post.photos.length;

  // showModal로 열어야 뒤 화면이 눌리지 않고 Esc로 닫힌다.
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const go = (next: number) => {
    const track = trackRef.current;
    if (track && next >= 0 && next < count) track.scrollTo({ left: track.clientWidth * next });
  };

  return (
    <dialog
      ref={dialogRef}
      className="post"
      aria-labelledby="post-title"
      onClose={onClose}
      onClick={(event) => {
        // 안쪽을 누르면 target이 안쪽 요소다. dialog 자신이면 바깥 어두운 곳을 누른 것이다.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        go(index + (event.key === "ArrowRight" ? 1 : -1));
      }}
    >
      <div className="post__layout">
        <div className="post__photos">
          <div
            ref={trackRef}
            className="post__track"
            onScroll={(event) => {
              const { scrollLeft, clientWidth } = event.currentTarget;
              setIndex(Math.round(scrollLeft / clientWidth));
            }}
          >
            {post.photos.map((photo, position) => (
              <div key={photo.path}>
                <Image
                  src={photo.src}
                  alt={`${title} 사진 ${position + 1}`}
                  fill
                  sizes="(max-width: 760px) 100vw, 800px"
                />
              </div>
            ))}
          </div>
          {count > 1 && (
            <>
              <button
                type="button"
                className="post__arrow"
                aria-label="이전 사진"
                disabled={index === 0}
                onClick={() => go(index - 1)}
              >
                <ChevronLeftIcon />
              </button>
              <button
                type="button"
                className="post__arrow post__arrow--next"
                aria-label="다음 사진"
                disabled={index === count - 1}
                onClick={() => go(index + 1)}
              >
                <ChevronRightIcon />
              </button>
              <span className="photo-count" aria-live="polite">
                {index + 1} / {count}
              </span>
            </>
          )}
        </div>
        <div className="post__text">
          <CategoryTag>{post.category}</CategoryTag>
          <h2 id="post-title">{title}</h2>
          <time>{formatDate(post.date)}</time>
          {post.body && <p>{post.body}</p>}
        </div>
      </div>
      <button
        type="button"
        className="post__close"
        aria-label="닫기"
        onClick={() => dialogRef.current?.close()}
      >
        <CloseIcon />
      </button>
    </dialog>
  );
}
