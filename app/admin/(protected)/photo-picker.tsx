"use client";

import { useEffect, useState } from "react";
import { resizeImage } from "@/lib/resize-image";

/**
 * 사진 한 장을 고르는 화면들이 함께 쓰는 부분. 공지와 선수단이 쓴다.
 *
 * 순서
 *   1. PhotoDropZone에서 파일을 고르거나 끌어다 놓으면 pick(파일)이 불린다.
 *   2. 브라우저에서 줄인 사진을 photo에 들고 있는다. 아직 서버로 가지 않는다.
 *   3. 저장할 때 appendTo(formData)가 새 사진(photo)이나 사진을 뺐다는 표시(remove_photo)를 넣는다.
 */
export function usePhoto(options: {
  /** 이미 저장되어 있는 사진의 주소 */
  savedUrl: string | null;
  /** 줄인 뒤의 긴 변 길이. 비우면 resizeImage의 기본값 */
  maxEdge?: number;
  onPicked?: () => void;
}) {
  // url은 이 브라우저 안에서만 열리는 임시 주소다.
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [keepsSaved, setKeepsSaved] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  // 사진을 바꾸거나 화면을 떠나면 임시 주소가 잡고 있던 메모리를 돌려준다.
  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  return {
    url: photo?.url ?? (keepsSaved ? options.savedUrl : null),
    working,
    error,
    async pick(picked: File | undefined) {
      if (!picked) return;
      setWorking(true);
      setError("");
      try {
        const file = await resizeImage(picked, options.maxEdge);
        setPhoto({ file, url: URL.createObjectURL(file) });
        options.onPicked?.();
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : "사진을 열지 못했습니다.");
      }
      setWorking(false);
    },
    remove() {
      setPhoto(null);
      setKeepsSaved(false);
    },
    appendTo(formData: FormData) {
      if (photo) formData.set("photo", photo.file);
      else if (!keepsSaved) formData.set("remove_photo", "1");
    },
  };
}

/** 눌러서 고르거나 끌어다 놓는 칸. 고른 파일을 그대로 넘겨주기만 한다. */
export function PhotoDropZone(props: {
  title: string;
  hint: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);
  return (
    <label
      className={`drop-zone drop-zone--live ${dragging ? "is-dragging" : ""}`}
      onDragOver={(event) => {
        // 막지 않으면 브라우저가 사진을 새 화면으로 열어 버려 적던 글이 사라진다.
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!props.disabled) props.onFiles([...event.dataTransfer.files]);
      }}
    >
      <strong>{props.title}</strong>
      {props.hint}
      <input
        type="file"
        className="sr-only"
        accept="image/jpeg,image/png,image/webp"
        multiple={props.multiple}
        disabled={props.disabled}
        onChange={(event) => {
          props.onFiles([...(event.target.files ?? [])]);
          // 비워 두어야 같은 파일을 다시 골라도 onChange가 불린다.
          event.target.value = "";
        }}
      />
    </label>
  );
}
