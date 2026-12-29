"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { postTitle, type GalleryPost } from "@/lib/content/types";

/**
 * 게시물의 사진을 한 칸에서 옆으로 넘겨 보는 부품. 연표의 사진 칸과 크게 보기 창이 함께 쓴다.
 *
 * 넘기기: 사진들이 옆으로 늘어선 줄을 CSS가 한 장씩 멈추게 한다(scroll-snap).
 *   휴대폰은 손가락으로 밀고, 컴퓨터는 양옆 화살표나 방향키를 쓴다. 모두 같은 줄을 움직이고,
 *   몇 번째인지는 줄이 움직인 거리로 계산한다.
 * 불러오기: 본 사진과 그 다음 한 장까지만 불러온다. 게시물마다 20장을 한꺼번에 받으면
 *   화면이 느려지고 Vercel 무료 플랜의 이미지 변환 횟수도 빨리 닳기 때문이다.
 */
export function PhotoSlider(props: {
  post: GalleryPost;
  /** 처음에 보여 줄 사진의 순서. 0부터 센다. */
  start?: number;
  sizes: string;
  className: string;
  /** 사진을 눌렀을 때. 없으면 사진은 눌리지 않는다. */
  onSelect?: (index: number) => void;
  children?: React.ReactNode;
}) {
  const { post, start = 0, onSelect } = props;
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const [seen, setSeen] = useState(start);
  const count = post.photos.length;

  // 가운데 사진부터 열 때 그 자리로 옮긴다. 옮기는 모습은 보이지 않게 한다.
  useEffect(() => {
    const track = trackRef.current;
    track?.scrollTo({ left: track.clientWidth * start, behavior: "instant" });
  }, [start]);

  const go = (next: number) => {
    const track = trackRef.current;
    if (track && next >= 0 && next < count) {
      track.scrollTo({ left: track.clientWidth * next, behavior: "smooth" });
    }
  };

  return (
    <div
      className={`slider ${props.className}`}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        go(index + (event.key === "ArrowRight" ? 1 : -1));
      }}
    >
      <div
        ref={trackRef}
        className="slider__track"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          // 브라우저가 화면을 다시 그리는 동안 폭이 잠깐 0이 될 수 있다. 0으로 나누면 순서가 NaN이 되어 사진이 사라진다.
          if (clientWidth === 0) return;
          const now = Math.round(scrollLeft / clientWidth);
          setIndex(now);
          setSeen((last) => Math.max(last, now));
        }}
      >
        {post.photos.map((photo, position) => {
          const image = position <= seen + 1 && (
            <Image
              src={photo.src}
              alt={`${postTitle(post)} 사진 ${position + 1}`}
              fill
              sizes={props.sizes}
            />
          );
          return onSelect ? (
            <button
              key={photo.path}
              type="button"
              aria-label={`${postTitle(post)} ${position + 1}번째 사진 크게 보기`}
              // 옆에 숨은 사진으로 Tab이 옮겨 가지 않게 한다.
              tabIndex={position === index ? 0 : -1}
              onClick={() => onSelect(position)}
            >
              {image}
            </button>
          ) : (
            <div key={photo.path}>{image}</div>
          );
        })}
      </div>
      {count > 1 && (
        <>
          <button
            type="button"
            className="slider__button slider__button--prev"
            aria-label="이전 사진"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            className="slider__button slider__button--next"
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
      {props.children}
    </div>
  );
}
