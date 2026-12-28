"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { signOut } from "@/app/(plain)/actions";
import { loginEnabled } from "@/lib/features";
import { findCurrent, sections } from "@/lib/navigation";
import { FullMenu, type RecruitCard } from "./full-menu";
import { MenuIcon, SearchIcon } from "./icons";
import { useAccount } from "./use-account";

export function SiteHeader({
  solid,
  recruitCard,
}: {
  solid: boolean;
  recruitCard: RecruitCard | null;
}) {
  const pathname = usePathname();
  const current = findCurrent(pathname);
  const [account, setAccount] = useAccount();
  // 펼친 묶음의 순서. 닫혀 있으면 null
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const menuRef = useRef<HTMLDialogElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const isOpen = openIndex !== null;
  const close = () => setOpenIndex(null);
  // 메인에서 로그아웃하면 상단이 다시 만들어지지 않으므로 이름을 직접 지운다.
  const logOut = async () => {
    setAccount(null);
    await signOut();
  };

  const className = [
    "site-header",
    solid && "site-header--solid",
    isOpen && "site-header--open",
    account && "site-header--account",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header
        className={className}
        onMouseLeave={close}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || openIndex === null) return;
          navRef.current?.querySelectorAll<HTMLElement>(".main-nav__link")[openIndex].focus();
          close();
        }}
      >
        <div className="container site-header__inner">
          <Link className="logo" href="/">
            한방스윙스
          </Link>

          <nav
            ref={navRef}
            className="main-nav"
            aria-label="주 메뉴"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) close();
            }}
          >
            <ul className="main-nav__list">
              {sections.map((section, index) => (
                <li
                  key={section.label}
                  className={[
                    "main-nav__item",
                    index === openIndex && "is-active",
                    section === current.section && "is-current",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onMouseEnter={() => setOpenIndex(index)}
                  onFocus={() => setOpenIndex(index)}
                >
                  <Link className="main-nav__link" href={section.pages[0].href} onClick={close}>
                    {section.label}
                  </Link>
                  <ul className="main-nav__sub">
                    {section.pages.map((page) => (
                      <li key={page.href}>
                        <Link
                          href={page.href}
                          aria-current={page === current.page ? "page" : undefined}
                          onClick={close}
                        >
                          {page.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-header__tools">
            {account ? (
              <>
                {account.isAdmin && (
                  <Link className="site-header__admin" href="/admin">
                    관리자 메뉴
                  </Link>
                )}
                <Link className="site-header__name" href="/account">
                  {account.name} 님<span className="sr-only">, 내 정보</span>
                </Link>
                <form action={logOut}>
                  <button className="site-header__logout">로그아웃</button>
                </form>
              </>
            ) : (
              loginEnabled && (
                <Link className="site-header__login" href="/login">
                  로그인
                </Link>
              )
            )}
            <Link className="icon-button" href="/notice#search" aria-label="공지 검색">
              <SearchIcon />
            </Link>
            <button
              type="button"
              className="icon-button"
              aria-label="전체 메뉴 열기"
              onClick={() => {
                close();
                menuRef.current?.showModal();
              }}
            >
              <MenuIcon />
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="mega-panel">
            <div className="container">
              <div className="mega-panel__lead">
                <strong>{sections[openIndex].label}</strong>
                <p>{sections[openIndex].description}</p>
              </div>
            </div>
          </div>
        )}
      </header>
      {isOpen && <div className="mega-dim" />}
      <FullMenu
        ref={menuRef}
        account={account}
        logOut={logOut}
        currentPage={current.page}
        recruitCard={recruitCard}
      />
    </>
  );
}
