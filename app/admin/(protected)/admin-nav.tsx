"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";

const groups = [
  [{ label: "관리자 홈", href: "/admin" }],
  [
    { label: "공지와 배너", href: "/admin/notices" },
    { label: "경기 일정", href: "/admin/schedule" },
    { label: "경기 결과", href: "/admin/results" },
    { label: "활동 소식", href: "/admin/news" },
    { label: "갤러리", href: "/admin/gallery" },
    { label: "선수단", href: "/admin/players" },
    { label: "임원진", href: "/admin/officers" },
    { label: "페이지 내용", href: "/admin/pages" },
    { label: "자주 묻는 질문", href: "/admin/faq" },
  ],
  [
    { label: "모집과 지원서", href: "/admin/recruitments" },
    { label: "문의함", href: "/admin/inquiries" },
  ],
  [{ label: "회원과 관리자", href: "/admin/members" }],
];

export function AdminNav({ counts }: { counts: Record<string, number> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isCurrent = (href: string) =>
    href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <aside className="admin-side on-dark">
      <div className="admin-side__head">
        <Link className="logo" href="/admin">
          한방스윙스
        </Link>
        <small>관리자</small>
        <button
          type="button"
          className="icon-button admin-side__toggle"
          aria-expanded={open}
          aria-controls="admin-menu"
          aria-label={open ? "관리자 메뉴 닫기" : "관리자 메뉴 열기"}
          onClick={() => setOpen(!open)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      <nav id="admin-menu" className={open ? "is-open" : undefined} aria-label="관리자 메뉴">
        {groups.map((group) => (
          <ul key={group[0].href}>
            {group.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                  {href in counts && (
                    <span className="admin-side__count">
                      {counts[href]}
                      <span className="sr-only">건</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </nav>
    </aside>
  );
}
