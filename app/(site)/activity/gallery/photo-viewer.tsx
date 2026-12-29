"use client";

import { useLayoutEffect, useRef } from "react";
import { CloseIcon } from "@/components/icons";
import { postTitle, type GalleryPost } from "@/lib/content/types";
import { PhotoSlider } from "./photo-slider";

/**
 * 게시물의 사진을 화면 가득, 잘리지 않게 보여 주는 창. 넘기는 것은 PhotoSlider가 한다.
 * X와 Esc는 모두 dialog의 close를 거쳐 onClose로 모인다.
 */
export function PhotoViewer(props: {
  post: GalleryPost;
  /** 처음에 보여 줄 사진의 순서. 0부터 센다. */
  start: number;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal로 열어야 뒤 화면이 눌리지 않고 Esc로 닫힌다.
  // PhotoSlider의 useEffect가 사진 폭을 재기 전에 열려 있어야 해서, 먼저 실행되는 useLayoutEffect를 쓴다.
  useLayoutEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="viewer"
      aria-label={`${postTitle(props.post)} 사진`}
      onClose={props.onClose}
    >
      <PhotoSlider post={props.post} start={props.start} sizes="100vw" className="viewer__slider">
        <button
          type="button"
          className="slider__button viewer__close"
          aria-label="닫기"
          onClick={() => dialogRef.current?.close()}
        >
          <CloseIcon />
        </button>
      </PhotoSlider>
    </dialog>
  );
}
