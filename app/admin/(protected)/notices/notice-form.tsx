"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { DEFAULT_CROP, type BannerCrop } from "@/lib/banner-crop";
import { NOTICE_CATEGORIES, type Banner, type NoticeCategory } from "@/lib/content/types";
import { resizeImage } from "@/lib/resize-image";
import { LiveSwitch, Panel } from "../admin-ui";
import { saveNotice } from "./actions";
import { BannerCropEditor } from "./banner-crop-editor";

export type NoticeFormValues = {
  category: NoticeCategory;
  title: string;
  body: string;
  noticeDate: string;
  photoUrl: string | null;
  bannerCrop: BannerCrop;
  isPublished: boolean;
  isPinned: boolean;
  showApply: boolean;
  inBanner: boolean;
  bannerText: string;
  bannerUntil: string;
};

/** 본문 도구. 누르면 커서 자리에 넣는다. 화면에 나오는 모양은 lib/notice-body.ts가 정한다. */
const BODY_TOOLS = [
  { label: "소제목", snippet: "## 소제목" },
  { label: "표", snippet: "| 일시 | 0월 0일 00:00 |\n| 장소 | 장소 이름 |" },
];

/**
 * 공지 쓰기와 수정이 함께 쓰는 입력 화면.
 *
 * 저장 순서
 *   1. 사진을 고르면 브라우저가 바로 줄여서(resizeImage) photo에 들고 있는다. 아직 서버로 가지 않는다.
 *   2. "올리기"나 "임시 저장"을 누르면 입력칸과 사진을 묶어 saveNotice에 한 번에 보낸다.
 *   3. 성공하면 목록으로 가고, 실패하면 안내 문장(state.message)이 나오며 적던 내용은 그대로 남는다.
 */
export function NoticeForm({
  id,
  initial,
  defaultImages,
}: {
  id: number | null;
  initial: NoticeFormValues;
  /** 사진이 없을 때 배너에 쓰는 분류별 배경 */
  defaultImages: Record<NoticeCategory, Banner["image"]>;
}) {
  const [state, save, pending] = useActionState(saveNotice.bind(null, id), null);

  // 미리보기에 바로 보여야 하는 값만 state로 두고, 나머지는 저장할 때 form에서 읽는다.
  const [category, setCategory] = useState(initial.category);
  const [title, setTitle] = useState(initial.title);
  const [bannerText, setBannerText] = useState(initial.bannerText);
  const [inBanner, setInBanner] = useState(initial.inBanner);
  const [isPinned, setIsPinned] = useState(initial.isPinned);
  const [showApply, setShowApply] = useState(initial.showApply);

  // 새로 고른 사진. url은 이 브라우저 안에서만 열리는 임시 주소다.
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [keepsOldPhoto, setKeepsOldPhoto] = useState(true);
  const [photoState, setPhotoState] = useState<"idle" | "working" | "dragging">("idle");
  const [photoError, setPhotoError] = useState("");
  const [crop, setCrop] = useState(initial.bannerCrop);
  const photoUrl = photo?.url ?? (keepsOldPhoto ? initial.photoUrl : null);

  const bodyRef = useRef<HTMLTextAreaElement>(null);

  // 사진을 바꾸거나 화면을 떠나면 임시 주소가 잡고 있던 메모리를 돌려준다.
  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  const pickPhoto = async (picked: File | undefined) => {
    if (!picked) return setPhotoState("idle");
    setPhotoState("working");
    setPhotoError("");
    try {
      const file = await resizeImage(picked);
      setPhoto({ file, url: URL.createObjectURL(file) });
      // 앞 사진에 맞춘 위치는 새 사진에 맞지 않으므로 처음으로 돌린다.
      setCrop(DEFAULT_CROP);
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "사진을 열지 못했습니다.");
    }
    setPhotoState("idle");
  };

  const insertSnippet = (snippet: string) => {
    const textarea = bodyRef.current;
    if (!textarea) return;
    const { value, selectionStart, selectionEnd } = textarea;
    // 도구가 만드는 글은 줄 맨 앞에서 시작해야 하므로 줄 중간이면 줄을 바꾸고 넣는다.
    const needsBreak = selectionStart > 0 && value[selectionStart - 1] !== "\n";
    textarea.setRangeText(
      `${needsBreak ? "\n" : ""}${snippet}\n`,
      selectionStart,
      selectionEnd,
      "end",
    );
    textarea.focus();
  };

  return (
    <form
      onKeyDown={(event) => {
        // 입력칸에서 Enter를 누르면 브라우저가 첫 단추인 "임시 저장"을 누른 것으로 처리해,
        // 올려 둔 공지가 내려갈 수 있다. 저장은 단추를 직접 누를 때만 한다.
        const { target } = event;
        if (event.key === "Enter" && target instanceof HTMLInputElement && target.type !== "file") {
          event.preventDefault();
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        // 누른 단추(submitter)의 intent 값으로 올리기와 임시 저장을 구분한다.
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const formData = new FormData(event.currentTarget, submitter);
        if (photo) formData.set("photo", photo.file);
        else if (!keepsOldPhoto) formData.set("remove_photo", "1");
        formData.set("banner_crop", JSON.stringify(crop));
        startTransition(() => save(formData));
      }}
    >
      <div className="admin-head">
        <h1>{id === null ? "공지 쓰기" : "공지 수정"}</h1>
        <div className="admin-head__actions">
          <Link className="button button--outline" href="/admin/notices">
            목록으로
          </Link>
          <button
            className="button button--outline"
            name="intent"
            value="draft"
            disabled={pending || photoState === "working"}
          >
            {initial.isPublished ? "내리고 임시 저장" : "임시 저장"}
          </button>
          <button
            className="button"
            name="intent"
            value="publish"
            disabled={pending || photoState === "working"}
          >
            {pending ? "저장하는 중" : initial.isPublished ? "저장하기" : "올리기"}
          </button>
        </div>
      </div>
      {state && (
        <p className="form-error notice-form__error" role="alert">
          {state.message}
        </p>
      )}
      <div className="admin-grid admin-grid--write">
        <Panel>
          <div className="form-grid">
            <label className="field">
              <span className="field__label">분류</span>
              <select
                className="input"
                name="category"
                value={category}
                onChange={(event) => setCategory(event.target.value as NoticeCategory)}
              >
                {NOTICE_CATEGORIES.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">올리는 날짜</span>
              <input
                className="input"
                type="date"
                name="notice_date"
                defaultValue={initial.noticeDate}
                required
              />
            </label>
            <label className="field is-full">
              <span className="field__label">제목</span>
              <input
                className="input"
                name="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="예: 신입 부원을 모집합니다"
                required
                maxLength={100}
              />
            </label>
            <div className="field is-full">
              <label className="field__label" htmlFor="notice-body">
                내용
              </label>
              <div className="editor-tools">
                {BODY_TOOLS.map(({ label, snippet }) => (
                  <button key={label} type="button" onClick={() => insertSnippet(snippet)}>
                    {label} 넣기
                  </button>
                ))}
              </div>
              <textarea
                ref={bodyRef}
                id="notice-body"
                className="input editor"
                name="body"
                defaultValue={initial.body}
                placeholder="공지 내용을 적어 주세요. 한 줄을 비우면 문단이 나뉩니다."
                maxLength={20000}
              />
            </div>
            <div className="field is-full">
              <span className="field__label">
                대표 사진<span className="field__optional">선택</span>
              </span>
              {photoUrl && (
                // 아직 올리지 않은 임시 주소도 보여 줘야 해서 next/image의 최적화를 끈다.
                <Image
                  className="notice-form__photo"
                  src={photoUrl}
                  alt="고른 대표 사진"
                  width={0}
                  height={0}
                  unoptimized
                />
              )}
              <label
                className={`drop-zone notice-form__drop ${photoState === "dragging" ? "is-dragging" : ""}`}
                onDragOver={(event) => {
                  // 막지 않으면 브라우저가 사진을 새 화면으로 열어 버려 적던 글이 사라진다.
                  event.preventDefault();
                  setPhotoState("dragging");
                }}
                onDragLeave={() => setPhotoState("idle")}
                onDrop={(event) => {
                  event.preventDefault();
                  pickPhoto(event.dataTransfer.files[0]);
                }}
              >
                <strong>
                  {photoState === "working"
                    ? "사진을 줄이는 중"
                    : photoUrl
                      ? "다른 사진으로 바꾸기"
                      : "눌러서 고르거나 사진을 끌어다 놓으세요"}
                </strong>
                JPG 또는 PNG 파일. 크기는 자동으로 줄입니다.
                <input
                  type="file"
                  className="sr-only"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    pickPhoto(event.target.files?.[0]);
                    // 비워 두어야 같은 파일을 다시 골라도 onChange가 불린다.
                    event.target.value = "";
                  }}
                />
              </label>
              {photoUrl && (
                <button
                  type="button"
                  className="button button--danger notice-form__remove"
                  onClick={() => {
                    setPhoto(null);
                    setKeepsOldPhoto(false);
                  }}
                >
                  사진 빼기
                </button>
              )}
              {photoError && (
                <p className="form-error" role="alert">
                  {photoError}
                </p>
              )}
            </div>
          </div>
        </Panel>
        <div className="admin-stack">
          <Panel title="메인 배너">
            <p className="line line--first">
              <strong>배너에 표시</strong>
              <LiveSwitch
                label="배너에 표시"
                name="in_banner"
                checked={inBanner}
                onChange={setInBanner}
              />
            </p>
            <div className="form-grid">
              <label className="field is-full">
                <span className="field__label">
                  배너에 보일 글<span className="field__optional">선택</span>
                </span>
                <input
                  className="input"
                  name="banner_text"
                  value={bannerText}
                  onChange={(event) => setBannerText(event.target.value)}
                  placeholder="예: 모집 기간 3월 2일 ~ 3월 9일"
                  maxLength={60}
                />
              </label>
              <label className="field is-full">
                <span className="field__label">
                  배너에 보일 마지막 날<span className="field__optional">선택</span>
                </span>
                <input
                  className="input"
                  type="date"
                  name="banner_until"
                  defaultValue={initial.bannerUntil}
                />
              </label>
            </div>
            <p className="panel__note">비워 두면 스위치를 끌 때까지 나옵니다</p>
            <h3 className="preview-title">{photoUrl ? "배너 사진 크기와 위치" : "미리보기"}</h3>
            <BannerCropEditor
              photoUrl={photoUrl}
              defaultImage={defaultImages[category]}
              crop={crop}
              onChange={setCrop}
              category={category}
              title={title}
              text={bannerText}
            />
          </Panel>
          <Panel>
            <p className="line line--first">
              <strong>목록 맨 위 고정</strong>
              <LiveSwitch
                label="목록 맨 위 고정"
                name="is_pinned"
                checked={isPinned}
                onChange={setIsPinned}
              />
            </p>
            <p className="line">
              <strong>지원하기 버튼 넣기</strong>
              <LiveSwitch
                label="지원하기 버튼 넣기"
                name="show_apply"
                checked={showApply}
                onChange={setShowApply}
              />
            </p>
            <p className="panel__note">
              지원하기 버튼은 &quot;모집과 지원서&quot;에서 만든 모집이 열려 있는 동안에만 보입니다
            </p>
          </Panel>
        </div>
      </div>
    </form>
  );
}
