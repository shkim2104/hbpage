"use client";

import { useState } from "react";
import { ALL, EmptyMessage, FilterBar, Pagination, usePages } from "@/components/list-controls";
import { Photo } from "@/components/photo";
import { GALLERY_CATEGORIES, type GalleryPhoto } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import { resizeImage } from "@/lib/resize-image";
import { AdminHead, FormError, Panel, SelectField, TextField } from "../admin-ui";
import { PhotoDropZone } from "../photo-picker";
import { useSave } from "../use-save";
import { addGalleryPhoto, deleteGalleryPhotos } from "./actions";

/**
 * 갤러리 화면에서 가장 크게 나오는 칸이 640px이라, 선명한 화면(2배)까지 1600px이면 넉넉하다.
 * 이 크기면 한 장에 0.1~0.9MB라서 무료 저장 공간(1GB)에 1,000장 넘게 들어간다.
 */
const PHOTO_MAX_EDGE = 1600;
const MB = 1024 * 1024;

type Waiting = { key: number; file: File; error?: string };

/**
 * 여러 장을 올리는 순서
 *   1. 고른 파일을 waiting(기다리는 목록)에 담는다. 아직 올리지 않으므로 빼거나 더 담을 수 있다.
 *   2. "사진 올리기"를 누르면 한 장씩 줄이고(resizeImage) 보낸다(addGalleryPhoto).
 *   3. 성공한 사진은 목록에서 빠지고, 실패한 사진은 이유와 함께 남아 다시 누르면 그것만 올라간다.
 * 분류, 날짜, 제목은 한 번에 올리는 사진 모두에 똑같이 들어간다.
 */
export function GalleryManager(props: {
  photos: GalleryPhoto[];
  /** 사진 보관함이 쓰는 바이트. 확인하지 못했으면 null */
  usage: number | null;
  today: string;
}) {
  const [waiting, setWaiting] = useState<Waiting[]>([]);
  // 올리는 중이면 몇 장째인지, 아니면 null
  const [progress, setProgress] = useState<{ now: number; total: number } | null>(null);
  const [category, setCategory] = useState(ALL);
  const [checked, setChecked] = useState<number[]>([]);
  const { message, pending, run } = useSave();
  const busy = pending || progress !== null;

  const { page, pageCount, setPage, pageItems } = usePages(
    props.photos.filter((photo) => category === ALL || photo.category === category),
    20,
  );

  const upload = async (form: HTMLFormElement) => {
    const failed: Waiting[] = [];
    for (const [index, item] of waiting.entries()) {
      setProgress({ now: index + 1, total: waiting.length });
      let error: string | undefined;
      try {
        const formData = new FormData(form);
        formData.set("photo", await resizeImage(item.file, PHOTO_MAX_EDGE));
        error = (await addGalleryPhoto(formData))?.message;
      } catch (failure) {
        // resizeImage의 안내이거나, 인터넷이 끊겨 서버에 닿지 못한 것이다.
        console.error("[갤러리 올리기]", item.file.name, failure);
        error = failure instanceof Error ? failure.message : "올리지 못했습니다.";
      }
      if (error) failed.push({ ...item, error });
    }
    setWaiting(failed);
    setProgress(null);
  };

  return (
    <>
      <AdminHead title="갤러리">
        <button
          type="button"
          className="button button--outline"
          disabled={busy || checked.length === 0}
          onClick={() => {
            if (confirm(`고른 사진 ${checked.length}장을 지울까요?\n되돌릴 수 없습니다.`)) {
              run(
                () => deleteGalleryPhotos(checked),
                () => setChecked([]),
              );
            }
          }}
        >
          선택한 사진 삭제{checked.length > 0 && ` (${checked.length})`}
        </button>
        <button className="button" form="gallery-upload" disabled={busy || waiting.length === 0}>
          {progress ? `${progress.total}장 중 ${progress.now}장째 올리는 중` : "사진 올리기"}
        </button>
      </AdminHead>
      <FormError>{message}</FormError>
      <Panel>
        <form
          id="gallery-upload"
          className="upload"
          onSubmit={(event) => {
            event.preventDefault();
            upload(event.currentTarget);
          }}
        >
          <div>
            <PhotoDropZone
              title="눌러서 고르거나 사진을 여러 장 끌어다 놓으세요"
              hint="JPG 또는 PNG 파일. 크기는 자동으로 줄입니다."
              multiple
              disabled={busy}
              onFiles={(files) =>
                setWaiting((items) => {
                  const first = (items.at(-1)?.key ?? 0) + 1;
                  return [...items, ...files.map((file, index) => ({ key: first + index, file }))];
                })
              }
            />
            {waiting.length > 0 && (
              <ul className="upload__list" aria-label="올릴 사진">
                {waiting.map((item) => (
                  <li key={item.key}>
                    <span>
                      {item.file.name}
                      {item.error && <strong className="form-error">{item.error}</strong>}
                    </span>
                    <button
                      type="button"
                      aria-label={`${item.file.name} 빼기`}
                      disabled={busy}
                      onClick={() =>
                        setWaiting((items) => items.filter(({ key }) => key !== item.key))
                      }
                    >
                      빼기
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="form-grid">
            <SelectField label="분류" name="category" options={GALLERY_CATEGORIES} full />
            <TextField
              label="촬영 날짜"
              type="date"
              name="taken_on"
              defaultValue={props.today}
              max={props.today}
              required
              full
            />
            <TextField
              label="제목"
              name="title"
              placeholder="비우면 분류가 나옵니다"
              maxLength={50}
              autoComplete="off"
              optional
              full
            />
          </div>
        </form>
        <p className="panel__note" role="status">
          {props.usage === null
            ? "저장 공간을 확인하지 못했습니다."
            : `무료 저장 공간 1,024MB 중 ${Math.ceil(props.usage / MB)}MB를 쓰고 있습니다. 900MB가 되면 더 올릴 수 없습니다.`}{" "}
          올린 사진은 누구나 볼 수 있으니, 얼굴이 나온 사람의 동의를 받고 올려 주세요.
        </p>
      </Panel>
      <FilterBar
        label="사진 분류"
        options={GALLERY_CATEGORIES}
        value={category}
        onChange={(value) => {
          setCategory(value);
          setPage(1);
          // 보이지 않는 사진이 함께 지워지지 않게 고른 것을 푼다.
          setChecked([]);
        }}
      />
      {pageItems.length === 0 && <EmptyMessage>올린 사진이 없습니다</EmptyMessage>}
      <ul className="pick-cards">
        {pageItems.map((photo) => (
          <li key={photo.id}>
            <label className="pick-card">
              <input
                type="checkbox"
                className="pick-card__check"
                aria-label={`${photo.title} ${formatDate(photo.date)} 고르기`}
                checked={checked.includes(photo.id)}
                disabled={busy}
                onChange={(event) =>
                  setChecked(
                    event.target.checked
                      ? [...checked, photo.id]
                      : checked.filter((id) => id !== photo.id),
                  )
                }
              />
              <Photo photo={photo.photo} sizes="(max-width: 760px) 50vw, 280px" />
              <span className="pick-card__text">
                <strong>{photo.title}</strong>
                {formatDate(photo.date)}
              </span>
            </label>
          </li>
        ))}
      </ul>
      {pageCount > 1 && (
        <Pagination
          page={page}
          pageCount={pageCount}
          onChange={(next) => {
            setPage(next);
            setChecked([]);
          }}
        />
      )}
    </>
  );
}
