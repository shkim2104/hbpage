import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { readAdminEvents } from "@/lib/admin-events";
import { getBannerSlides, getUpcomingGames } from "@/lib/content";
import { getInquiries } from "@/lib/content/admin";
import { formatDate, formatMonthDay } from "@/lib/format";
import { isWaitingResult } from "@/lib/event";
import { formatShortDateTime } from "@/lib/recruitment";
import { AdminHead, Line, Panel, PanelLink, PreviewNotice } from "./admin-ui";

export const metadata: Metadata = { title: "관리자 홈" };

const shortcuts = [
  { label: "공지 쓰기", href: "/admin/notices/new" },
  { label: "경기 결과 입력", href: "/admin/results" },
  { label: "사진 올리기", href: "/admin/gallery" },
  { label: "선수 추가", href: "/admin/players" },
  { label: "일정 추가", href: "/admin/schedule" },
  { label: "인사말 수정", href: "/admin/pages" },
];

type RecentApplication = { id: string; name: string; created_at: string; recruitment_id: string };

export default async function AdminHomePage() {
  const { supabase } = await requireAdmin();
  const [received, recent, inquiries, banners, games, events] = await Promise.all([
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "received"),
    supabase
      .from("applications")
      .select("id, name, created_at, recruitment_id")
      .order("created_at", { ascending: false })
      .limit(4)
      .returns<RecentApplication[]>(),
    getInquiries(),
    getBannerSlides(),
    getUpcomingGames(),
    readAdminEvents(),
  ]);
  if (received.error || recent.error) {
    throw new Error(`지원서 조회 실패: ${(received.error ?? recent.error)?.message}`);
  }
  const nextGame = games.at(0);
  const summary = [
    {
      label: "새 지원서",
      count: received.count ?? 0,
      link: "지원서 보기",
      href: "/admin/recruitments",
    },
    {
      label: "답변 전 문의",
      count: inquiries.filter((inquiry) => !inquiry.answered).length,
      link: "문의함 열기",
      href: "/admin/inquiries",
    },
    {
      label: "배너에 나오는 공지",
      count: banners.length,
      link: "순서 바꾸기",
      href: "/admin/notices",
    },
    {
      label: "결과 입력 전 경기",
      count: events.filter(isWaitingResult).length,
      link: "결과 입력",
      href: "/admin/results",
    },
  ];

  return (
    <>
      <AdminHead title="관리자 홈" />
      <PreviewNotice>
        문의는 아직 임시로 넣은 내용이고, 나머지는 모두 실제 내용입니다.
      </PreviewNotice>
      <ul className="summary-cards">
        {summary.map((item) => (
          <li key={item.label} className="panel">
            <span>{item.label}</span>
            <strong>{item.count}</strong>
            <Link href={item.href}>{item.link}</Link>
          </li>
        ))}
      </ul>
      <div className="admin-grid admin-grid--halves">
        <Panel title="바로 하기">
          <div className="shortcuts">
            {shortcuts.map(({ label, href }) => (
              <Link key={label} className="button button--outline" href={href}>
                {label}
              </Link>
            ))}
          </div>
        </Panel>
        <Panel title="다음 경기" aside={<PanelLink href="/admin/schedule">일정 전체</PanelLink>}>
          {nextGame ? (
            <>
              <Line label={nextGame.opponent}>
                {formatMonthDay(nextGame.date)} {nextGame.time || "시간 미정"}
              </Line>
              <Line label="장소">{nextGame.venue || "장소 미정"}</Line>
              <Line label="대회">{nextGame.competition || "없음"}</Line>
            </>
          ) : (
            <p className="panel__note">아직 잡힌 경기가 없습니다</p>
          )}
        </Panel>
        <Panel
          title="최근 지원서"
          aside={<PanelLink href="/admin/recruitments">전체 보기</PanelLink>}
        >
          {recent.data?.length === 0 && <p className="panel__note">아직 받은 지원서가 없습니다</p>}
          {recent.data?.map((application) => (
            <Line key={application.id} label={application.name}>
              {formatShortDateTime(application.created_at)}
            </Line>
          ))}
        </Panel>
        <Panel title="최근 문의" aside={<PanelLink href="/admin/inquiries">전체 보기</PanelLink>}>
          {inquiries.slice(0, 4).map((inquiry) => (
            <Line key={inquiry.id} label={inquiry.title}>
              {formatDate(inquiry.date)}
            </Line>
          ))}
        </Panel>
      </div>
    </>
  );
}
