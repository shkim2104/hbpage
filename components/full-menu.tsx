"use client";

import Link from "next/link";
import { loginEnabled } from "@/lib/features";
import { sections, type PageLink } from "@/lib/navigation";
import { ArrowIcon, CloseIcon } from "./icons";
import type { Account } from "./use-account";

export type RecruitCard = { title: string; period: string };

/** 상단 메뉴 단추로 여는 전체 메뉴. 휴대폰에서는 펼침 메뉴를 대신한다. */
export function FullMenu(props: {
  ref: React.RefObject<HTMLDialogElement | null>;
  account: Account | null;
  logOut: () => Promise<void>;
  currentPage: PageLink | null;
  recruitCard: RecruitCard | null;
}) {
  const { ref, account, logOut, currentPage, recruitCard } = props;
  const close = () => ref.current?.close();
  return (
    <dialog ref={ref} className="full-menu" aria-labelledby="full-menu-title">
      <div className="container">
        <div className="full-menu__top">
          <Link className="logo" href="/" onClick={close}>
            한방스윙스
          </Link>
          <button type="button" className="full-menu__close" onClick={close}>
            닫기
            <CloseIcon />
          </button>
        </div>
        <div className="full-menu__body">
          <div>
            <h2 id="full-menu-title">전체 메뉴</h2>
            {(account || loginEnabled) && (
              <div className="full-menu__account">
                {account ? (
                  <>
                    {account.isAdmin && (
                      <Link href="/admin" onClick={close}>
                        관리자 메뉴
                      </Link>
                    )}
                    <Link href="/account" onClick={close}>
                      내 정보
                    </Link>
                    <form action={logOut}>
                      <button onClick={close}>로그아웃</button>
                    </form>
                  </>
                ) : (
                  <Link href="/login" onClick={close}>
                    로그인
                  </Link>
                )}
              </div>
            )}
            {recruitCard && (
              <Link className="recruit-card" href="/apply" onClick={close}>
                <span className="pill">모집</span>
                <strong>{recruitCard.title}</strong>
                <span>{recruitCard.period}</span>
                <span className="more-link">
                  지원하기
                  <ArrowIcon />
                </span>
              </Link>
            )}
          </div>
          <nav className="full-menu__sections" aria-label="전체 메뉴">
            {sections.map((section) => (
              <section key={section.label}>
                <h3>{section.label}</h3>
                <ul>
                  {section.pages.map((page) => (
                    <li key={page.href}>
                      <Link
                        href={page.href}
                        aria-current={page === currentPage ? "page" : undefined}
                        onClick={close}
                      >
                        {page.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </div>
      </div>
    </dialog>
  );
}
