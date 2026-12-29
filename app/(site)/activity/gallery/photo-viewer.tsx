"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/icons";
import { postTitle, type GalleryPost } from "@/lib/content/types";

/**
 * 게시물의 사진을 화면 가득, 잘리지 않게 보여 주는 창.
 *
 * 넘기기: 사진들이 옆으로 늘어선 줄을 CSS가 한 장씩 멈추게 한다(scroll-snap).
 *   휴대폰은 손가락으로 밀고, 컴퓨터는 화살표 단추나 방향키를 쓴다. 모두 같은 줄을 움직이고,
 *   몇 번째인지는 줄이 움직인 거리로 계산한다.
 * 닫기: X와 Esc는 모두 dialog의 close를 거쳐 onClose로 모인다.
 */
export function PhotoViewer(props: {
  post: GalleryPost;
  /** 처음에 보여 줄 사진의 순서. 0부터 센다. */
  start: number;
  onClose: () => void;
}) {
  const { post, start } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const count = post.photos.length;

  const go = (next: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    if (track && next >= 0 && next < count) {
      track.scrollTo({ left: track.clientWidth * next, behavior });
    }
  };

  // showModal로 열어야 뒤 화면이 눌리지 않고 Esc로 닫힌다. 폭은 열린 뒤에야 정해지므로 그다음에 옮긴다.
  useEffect(() => {
    dialogRef.current?.showModal();
    const track = trackRef.current;
    track?.scrollTo({ left: track.clientWidth * start, behavior: "instant" });
  }, [start]);

  return (
    <dialog
      ref={dialogRef}
      className="viewer"
      aria-label={`${postTitle(post)} 사진`}
      onClose={props.onClose}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        go(index + (event.key === "ArrowRight" ? 1 : -1));
      }}
    >
      <div
        ref={trackRef}
        className="viewer__track"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          setIndex(Math.round(scrollLeft / clientWidth));
        }}
      >
        {post.photos.map((photo, position) => (
          <div key={photo.path}>
            <Image
              src={photo.src}
              alt={`${postTitle(post)} 사진 ${position + 1}`}
              fill
              sizes="100vw"
            />
          </div>
        ))}
      </div>
      {count > 1 && (
        <>
          <button
            type="button"
            className="viewer__button viewer__button--prev"
            aria-label="이전 사진"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className="viewer__button viewer__button--next"
            aria-label="다음 사진"
            disabled={index === count - 1}
            onClick={() => go(index + 1)}
          >
            <ChevronRightIcon />
          </button>
          <span className="viewer__count" aria-live="polite">
            {index + 1} / {count}
          </span>
        </>
      )}
      <button
        type="button"
        className="viewer__button viewer__button--close"
        aria-label="닫기"
        onClick={() => dialogRef.current?.close()}
      >
        <CloseIcon />
      </button>
    </dialog>
  );
}
