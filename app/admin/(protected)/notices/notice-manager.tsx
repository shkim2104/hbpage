"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import {
  ALL,
  EmptyMessage,
  FilterBar,
  matches,
  Pagination,
  SearchField,
  usePages,
} from "@/components/list-controls";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { CategoryTag } from "@/components/ui";
import { NOTICE_CATEGORIES, type NoticeCategory } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import type { FormState } from "../../actions";
import { LiveSwitch, Panel, StatusBadge, TableScroll } from "../admin-ui";
import { deleteNotice, setBannerOrder, setNoticeSwitch } from "./actions";

type NoticeItem = {
  id: number;
  category: NoticeCategory;
  title: string;
  date: string;
  isPublished: boolean;
  isPinned: boolean;
  /** 관리자가 켜 둔 스위치 */
  inBanner: boolean;
  /** 지금 실제로 배너에 나오는지. 임시 저장이거나 마지막 날이 지났으면 스위치가 켜져 있어도 false다. */
  isBannerLive: boolean;
};
type BannerItem = { id: number; category: NoticeCategory; title: string; image: string };

/**
 * 공지 목록과 배너 순서.
 *
 * 스위치와 단추를 누르면 서버 함수(actions.ts)를 부르고, 끝나면 서버가 새 목록을 내려보낸다.
 * 화면이 따로 값을 고쳐 두지 않으므로 보이는 것이 항상 DB에 저장된 것과 같다.
 * 저장하는 동안에는 단추를 모두 잠가 두 요청이 겹치지 않게 한다.
 */
export function NoticeManager({
  notices,
  banners,
}: {
  notices: NoticeItem[];
  banners: BannerItem[];
}) {
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const { page, pageCount, setPage, pageItems } = usePages(
    notices.filter(
      (notice) =>
        (category === ALL || notice.category === category) && matches(notice.title, query),
    ),
    10,
  );

  /** 서버 함수를 부르고, 실패했으면 돌려받은 안내를 보여 준다. */
  const run = (action: () => Promise<FormState>) => {
    setMessage("");
    startTransition(async () => {
      const result = await action();
      if (result) setMessage(result.message);
    });
  };

  /** index번째 배너를 옆 배너와 맞바꾼 뒤, 바뀐 전체 순서를 저장한다. */
  const moveBanner = (index: number, step: -1 | 1) => {
    const ids = banners.map(({ id }) => id);
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    run(() => setBannerOrder(ids));
  };

  return (
    <>
      {message && (
        <p className="form-error admin-notice" role="alert">
          {message}
        </p>
      )}
      <Panel title="메인 배너 순서">
        {banners.length === 0 ? (
          <p className="panel__note">
            배너에 나오는 공지가 없어 메인에는 동아리 이름이 보입니다. 아래 목록에서 &quot;배너에
            표시&quot;를 켜 주세요.
          </p>
        ) : (
          <ol className="banner-order">
            {banners.map((banner, index) => (
              <li key={banner.id}>
                <div className="banner-preview">
                  <Image src={banner.image} alt="" fill sizes="(max-width: 760px) 50vw, 280px" />
                  <span className="pill">
                    {index + 1}번 {banner.category}
                  </span>
                  <strong>{banner.title}</strong>
                </div>
                <div className="banner-order__buttons">
                  <button
                    type="button"
                    aria-label={`${banner.title} 앞으로`}
                    disabled={pending || index === 0}
                    onClick={() => moveBanner(index, -1)}
                  >
                    <ChevronLeftIcon />
                  </button>
                  <button
                    type="button"
                    aria-label={`${banner.title} 뒤로`}
                    disabled={pending || index === banners.length - 1}
                    onClick={() => moveBanner(index, 1)}
                  >
                    <ChevronRightIcon />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Panel>
      <section className="panel" aria-label="공지 목록">
        <FilterBar
          label="공지 분류"
          options={NOTICE_CATEGORIES}
          value={category}
          onChange={(value) => {
            setCategory(value);
            setPage(1);
          }}
        >
          <SearchField
            label="공지 제목 검색"
            placeholder="검색어를 입력하세요"
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
        </FilterBar>
        <TableScroll label="공지 표">
          <table className="table">
            <thead>
              <tr>
                <th>분류</th>
                <th>제목</th>
                <th>날짜</th>
                <th>상태</th>
                <th>배너에 표시</th>
                <th>목록 맨 위 고정</th>
                <th>
                  <span className="sr-only">관리</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((notice) => (
                <tr key={notice.id}>
                  <td>
                    <CategoryTag>{notice.category}</CategoryTag>
                  </td>
                  <td className="is-title notice-table__title">{notice.title}</td>
                  <td>{formatDate(notice.date)}</td>
                  <td>
                    <StatusBadge tone={notice.isPublished ? "good" : undefined}>
                      {notice.isPublished ? "올림" : "임시 저장"}
                    </StatusBadge>
                  </td>
                  <td>
                    <LiveSwitch
                      label={`${notice.title} 배너에 표시`}
                      checked={notice.inBanner}
                      disabled={pending}
                      onChange={(checked) =>
                        run(() => setNoticeSwitch(notice.id, "in_banner", checked))
                      }
                    />
                    {notice.inBanner && notice.isPublished && !notice.isBannerLive && (
                      <span className="field__optional">기간 끝남</span>
                    )}
                  </td>
                  <td>
                    <LiveSwitch
                      label={`${notice.title} 맨 위 고정`}
                      checked={notice.isPinned}
                      disabled={pending}
                      onChange={(checked) =>
                        run(() => setNoticeSwitch(notice.id, "is_pinned", checked))
                      }
                    />
                  </td>
                  <td>
                    <span className="row-actions">
                      <Link
                        href={`/admin/notices/${notice.id}/edit`}
                        aria-label={`${notice.title} 수정`}
                      >
                        수정
                      </Link>
                      <button
                        type="button"
                        className="is-danger"
                        aria-label={`${notice.title} 삭제`}
                        disabled={pending}
                        onClick={() => {
                          if (confirm(`"${notice.title}" 공지를 지울까요?\n되돌릴 수 없습니다.`)) {
                            run(() => deleteNotice(notice.id));
                          }
                        }}
                      >
                        삭제
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
        {pageItems.length === 0 && (
          <EmptyMessage>
            {notices.length === 0 ? "아직 쓴 공지가 없습니다" : "조건에 맞는 공지가 없습니다"}
          </EmptyMessage>
        )}
        <Pagination page={page} pageCount={pageCount} onChange={setPage} />
      </section>
    </>
  );
}
