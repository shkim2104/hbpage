"use client";

import { useState } from "react";
import { StackIcon } from "@/components/icons";
import { ALL, EmptyMessage, FilterBar, Pagination, usePages } from "@/components/list-controls";
import { Photo } from "@/components/photo";
import { PostDay } from "@/components/post-day";
import { GALLERY_CATEGORIES, postTitle, type GalleryPost } from "@/lib/content/types";
import { formatDate, formatYear } from "@/lib/format";
import { FormError } from "../admin-ui";
import { useSave } from "../use-save";
import { deleteGalleryPosts } from "./actions";
import { PostEditor } from "./post-editor";

/**
 * 갤러리 관리 화면. 위는 게시물을 쓰는 칸(PostEditor), 아래는 올린 게시물 목록이다.
 *
 * 수정: 아래에서 하나를 고르고 맨 위의 "수정"을 누르면, 위의 칸이 그 게시물의 내용으로 바뀐다.
 * 삭제: 여러 개를 골라 한 번에 지울 수 있다.
 * 쓰는 칸은 key가 바뀔 때 새로 만들어진다. 저장할 때마다 round가 늘어 빈 칸으로 돌아간다.
 */
export function GalleryManager(props: {
  posts: GalleryPost[];
  usage: number | null;
  today: string;
}) {
  const [editing, setEditing] = useState<GalleryPost | null>(null);
  const [round, setRound] = useState(0);
  const [category, setCategory] = useState(ALL);
  const [checked, setChecked] = useState<number[]>([]);
  const { message, pending, run } = useSave();

  const { page, pageCount, setPage, pageItems } = usePages(
    props.posts.filter((post) => category === ALL || post.category === category),
    20,
  );
  const target =
    checked.length === 1 ? props.posts.find((post) => post.id === checked[0]) : undefined;

  return (
    <>
      <PostEditor
        key={editing ? `edit-${editing.id}` : `new-${round}`}
        post={editing}
        usage={props.usage}
        today={props.today}
        disabled={pending}
        onDone={() => {
          setEditing(null);
          setChecked([]);
          setRound(round + 1);
        }}
        actions={({ busy, leave }) => (
          <>
            <button
              type="button"
              className="button button--outline"
              disabled={busy || checked.length === 0}
              onClick={() => {
                if (
                  confirm(
                    `고른 게시물 ${checked.length}개를 사진까지 모두 지울까요?\n되돌릴 수 없습니다.`,
                  )
                ) {
                  run(
                    () => deleteGalleryPosts(checked),
                    () => setChecked([]),
                  );
                }
              }}
            >
              삭제{checked.length > 0 && ` (${checked.length})`}
            </button>
            <button
              type="button"
              className="button button--outline"
              disabled={busy || !target}
              onClick={() => {
                if (!target || !leave()) return;
                setEditing(target);
                window.scrollTo({ top: 0 });
              }}
            >
              수정
            </button>
          </>
        )}
      />
      <FormError>{message}</FormError>
      {!editing && (
        <>
          <FilterBar
            label="게시물 분류"
            options={GALLERY_CATEGORIES}
            value={category}
            onChange={(value) => {
              setCategory(value);
              setPage(1);
              // 보이지 않는 게시물이 함께 지워지지 않게 고른 것을 푼다.
              setChecked([]);
            }}
          />
          {pageItems.length === 0 ? (
            <EmptyMessage>올린 게시물이 없습니다</EmptyMessage>
          ) : (
            <p className="gallery-help">
              고치거나 지울 게시물을 고른 뒤 맨 위의 단추를 누르세요. 수정은 하나씩 할 수 있습니다.
            </p>
          )}
          <ul className="pick-cards">
            {pageItems.map((post) => (
              <li key={post.id}>
                <label className="pick-card">
                  <input
                    type="checkbox"
                    className="pick-card__check"
                    aria-label={`${postTitle(post)} ${formatDate(post.date)} 고르기`}
                    checked={checked.includes(post.id)}
                    disabled={pending}
                    onChange={(event) =>
                      setChecked(
                        event.target.checked
                          ? [...checked, post.id]
                          : checked.filter((id) => id !== post.id),
                      )
                    }
                  />
                  <Photo
                    photo={{ src: post.photos[0].src, alt: "" }}
                    sizes="(max-width: 760px) 50vw, 280px"
                  >
                    {post.photos.length > 1 && (
                      <span className="photo-count">
                        <StackIcon />
                        {post.photos.length}
                      </span>
                    )}
                  </Photo>
                  <span className="pick-card__text">
                    <PostDay date={post.date} category={post.category} />
                    <strong>{postTitle(post)}</strong>
                    {formatYear(post.date)}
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
      )}
    </>
  );
}
