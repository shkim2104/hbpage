"use client";

import { useCallback, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { PostDay } from "@/components/post-day";
import { GALLERY_CATEGORIES, MAX_POST_PHOTOS, type GalleryPost } from "@/lib/content/types";
import { resizeImage } from "@/lib/resize-image";
import { AdminHead, FormError, Panel, SelectField, TextField } from "../admin-ui";
import { PhotoDropZone } from "../photo-picker";
import { discardGalleryPhotos, saveGalleryPost, uploadGalleryPhoto } from "./actions";

/**
 * 갤러리에서 사진을 크게 볼 때의 칸이 약 800px이라, 선명한 화면(2배)까지 1600px이면 넉넉하다.
 * 이 크기면 한 장에 0.1~0.9MB라서 무료 저장 공간(1GB)에 1,000장 넘게 들어간다.
 */
const PHOTO_MAX_EDGE = 1600;
const MB = 1024 * 1024;

/**
 * 게시물에 넣을 사진 한 장.
 *   이미 저장된 사진: path와 src가 있다.
 *   새로 고른 사진: file이 있고, 보관함에 올라간 뒤에는 path도 생긴다.
 */
type Item = { key: string; path?: string; src?: string; file?: File };

/** 고른 사진 미리보기. 임시 주소는 사진이 화면에서 사라질 때 돌려주어 메모리가 쌓이지 않게 한다. */
function Preview({ item, alt }: { item: Item; alt: string }) {
  const { file, src } = item;
  const ref = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image || !file) return;
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  // 아직 올리지 않은 임시 주소도 보여 줘야 해서 next/image를 쓰지 않는다.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={file ? undefined : src} alt={alt} />;
}

/**
 * 게시물 하나를 쓰거나 고치는 칸. 화면 맨 위의 제목과 단추 줄도 함께 그린다.
 * 부모가 key를 바꾸면 새로 만들어지므로, 여기의 상태는 늘 게시물 하나의 것이다.
 *
 * 사진을 고르면: 브라우저에서 바로 줄여 items에 담는다. 서버로는 아직 가지 않는다.
 * 저장을 누르면
 *   1. path가 없는 사진을 한 장씩 올리고(uploadGalleryPhoto) 받은 path를 items에 적어 둔다.
 *   2. 모두 올라가면 path 목록과 글을 저장한다(saveGalleryPost).
 *   중간에 실패하면 적던 내용은 그대로 남고, 다시 누르면 path가 없는 사진부터 이어서 올린다.
 */
export function PostEditor(props: {
  /** 고칠 게시물. 새 게시물이면 null */
  post: GalleryPost | null;
  /** 사진 보관함이 쓰는 바이트. 확인하지 못했으면 null */
  usage: number | null;
  today: string;
  /** 부모가 다른 일(삭제)을 하는 중 */
  disabled: boolean;
  /** 저장했거나 수정을 그만뒀을 때 */
  onDone: () => void;
  /**
   * 새 게시물을 쓰는 동안 맨 위에 함께 놓는 단추들.
   * leave는 적던 사진을 버려도 되는지 묻고, 버리면 정리한 뒤 true를 돌려준다.
   */
  actions: (state: { busy: boolean; leave: () => boolean }) => React.ReactNode;
}) {
  const { post } = props;
  const [items, setItems] = useState<Item[]>(
    () => post?.photos.map((photo) => ({ key: photo.path, ...photo })) ?? [],
  );
  const [currentKey, setCurrentKey] = useState("");
  const [message, setMessage] = useState("");
  // 하는 일을 적은 단추 글. 비어 있으면 쉬는 중이다.
  const [working, setWorking] = useState("");
  // 사진 위의 큰 날짜와 분류를 고르는 대로 바꿔, 올라갔을 때의 모습을 미리 보여 준다.
  const [category, setCategory] = useState<string>(post?.category ?? GALLERY_CATEGORIES[0]);
  const [date, setDate] = useState(post?.date ?? props.today);
  const busy = props.disabled || working !== "";

  // 고른 사진이 없거나 빠졌으면 첫 사진을 크게 보여 준다.
  const index = Math.max(
    0,
    items.findIndex((item) => item.key === currentKey),
  );
  const current = items[index];

  /** 보관함에는 올라갔지만 저장된 게시물에는 없는 사진을 지운다. */
  const discard = (targets: Item[]) => {
    const saved = post?.photos.map((photo) => photo.path) ?? [];
    const paths = targets.flatMap(({ path }) => (path && !saved.includes(path) ? [path] : []));
    if (paths.length > 0) {
      discardGalleryPhotos(paths).catch((failure) => console.error("[갤러리 정리]", failure));
    }
  };

  const addFiles = async (files: File[]) => {
    const room = MAX_POST_PHOTOS - items.length;
    const problems: string[] = [];
    if (files.length > room) {
      problems.push(
        `게시물 하나에 ${MAX_POST_PHOTOS}장까지 넣을 수 있어 ${files.length - room}장은 뺐습니다.`,
      );
    }
    setMessage("");
    setWorking("사진 준비 중");
    for (const original of files.slice(0, room)) {
      try {
        const file = await resizeImage(original, PHOTO_MAX_EDGE);
        setItems((list) => [...list, { key: crypto.randomUUID(), file }]);
      } catch (failure) {
        problems.push(
          `${original.name}: ${failure instanceof Error ? failure.message : "열지 못했습니다."}`,
        );
      }
    }
    setMessage(problems.join(" "));
    setWorking("");
  };

  const move = (step: -1 | 1) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setCurrentKey(current.key);
    setItems(next);
  };

  const remove = () => {
    discard([current]);
    setCurrentKey((items[index + 1] ?? items[index - 1])?.key ?? "");
    setItems(items.filter((item) => item !== current));
  };

  const save = async (form: HTMLFormElement) => {
    // 저장을 기다리는 동안 적은 글이 섞이지 않게 누른 순간의 값을 쓴다.
    const formData = new FormData(form);
    const list = [...items];
    const total = list.filter((item) => !item.path).length;
    let now = 0;
    setMessage("");
    setWorking("저장 중");
    try {
      for (const [position, item] of list.entries()) {
        if (item.path || !item.file) continue;
        now += 1;
        setWorking(`${total}장 중 ${now}장째 올리는 중`);
        const photo = new FormData();
        photo.set("photo", item.file);
        const result = await uploadGalleryPhoto(photo);
        if ("message" in result) {
          setMessage(`${position + 1}번째 사진: ${result.message}`);
          return;
        }
        list[position] = { ...item, path: result.path };
        setItems([...list]);
      }
      setWorking("저장 중");
      if (post) formData.set("id", String(post.id));
      for (const { path } of list) if (path) formData.append("path", path);
      const error = await saveGalleryPost(formData);
      if (error) setMessage(error.message);
      else props.onDone();
    } catch (failure) {
      // 인터넷이 끊겨 서버에 닿지 못했거나 로그인이 풀렸다.
      console.error("[갤러리 저장]", failure);
      setMessage("서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.");
    } finally {
      setWorking("");
    }
  };

  const leave = () => {
    if (items.length > 0 && !confirm("새 게시물에 고른 사진이 사라집니다. 계속할까요?")) {
      return false;
    }
    discard(items);
    return true;
  };

  return (
    <>
      <AdminHead title={post ? "갤러리 게시물 수정" : "갤러리"}>
        {post ? (
          <button
            type="button"
            className="button button--outline"
            disabled={busy}
            onClick={() => {
              discard(items);
              props.onDone();
            }}
          >
            수정 취소
          </button>
        ) : (
          props.actions({ busy, leave })
        )}
        <button className="button" form="gallery-post" disabled={busy || items.length === 0}>
          {working || (post ? "수정 저장" : "게시물 올리기")}
        </button>
      </AdminHead>
      <FormError>{message}</FormError>
      <Panel>
        <form
          id="gallery-post"
          className="post-form"
          onSubmit={(event) => {
            event.preventDefault();
            save(event.currentTarget);
          }}
        >
          <div className="post-form__stop">
            <PostDay date={date} category={category} />
            {current && (
              <>
                <div className="post-form__photo">
                  <Preview key={current.key} item={current} alt={`${index + 1}번째 사진`} />
                  <span className="photo-count">
                    {index + 1} / {items.length}
                  </span>
                </div>
                <div className="post-form__tools">
                  <button
                    type="button"
                    className="chip"
                    disabled={busy || index === 0}
                    onClick={() => move(-1)}
                  >
                    <ChevronLeftIcon />
                    앞으로
                  </button>
                  <button
                    type="button"
                    className="chip"
                    disabled={busy || index === items.length - 1}
                    onClick={() => move(1)}
                  >
                    뒤로
                    <ChevronRightIcon />
                  </button>
                  <button type="button" className="chip" disabled={busy} onClick={remove}>
                    이 사진 빼기
                  </button>
                </div>
                <ul className="post-form__thumbs" aria-label="고른 사진">
                  {items.map((item, position) => (
                    <li key={item.key}>
                      <button
                        type="button"
                        aria-label={`${position + 1}번째 사진 크게 보기`}
                        aria-pressed={item === current}
                        onClick={() => setCurrentKey(item.key)}
                      >
                        <Preview item={item} alt="" />
                        {position === 0 && <span>대표</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <PhotoDropZone
              title={current ? "사진 더 넣기" : "눌러서 고르거나 사진을 여러 장 끌어다 놓으세요"}
              hint={`${MAX_POST_PHOTOS}장 중 ${items.length}장을 골랐습니다. JPG 또는 PNG 파일이며 크기는 자동으로 줄입니다.`}
              multiple
              disabled={busy || items.length >= MAX_POST_PHOTOS}
              onFiles={addFiles}
            />
          </div>
          <div className="form-grid">
            <TextField
              label="제목"
              name="title"
              defaultValue={post?.title}
              placeholder="비우면 분류가 나옵니다"
              maxLength={50}
              autoComplete="off"
              optional
              full
            />
            <label className="field is-full">
              <span className="field__label">
                내용<span className="field__optional">선택</span>
              </span>
              <textarea
                className="input post-form__body"
                name="body"
                defaultValue={post?.body}
                placeholder="사진과 함께 보여 줄 글을 적어 주세요"
                maxLength={1000}
              />
            </label>
            <SelectField
              label="분류"
              name="category"
              options={GALLERY_CATEGORIES}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              full
            />
            <TextField
              label="촬영 날짜"
              type="date"
              name="taken_on"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              max={props.today}
              required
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
    </>
  );
}
