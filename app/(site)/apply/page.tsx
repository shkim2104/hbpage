import type { Metadata } from "next";
import { SubPage } from "@/components/sub-page";
import { getCurrentRecruitment } from "@/lib/current-recruitment";
import { formatDateTime, getPhase } from "@/lib/recruitment";
import { ApplyForm } from "./form";

export const metadata: Metadata = { title: "신입 부원 지원" };

// 모집 시작과 마감 시각에 맞춰 바로 바뀌어야 하므로 요청마다 만든다.
export const dynamic = "force-dynamic";

export default async function ApplyPage() {
  const recruitment = await getCurrentRecruitment();
  const frame = {
    href: "/apply",
    title: "신입 부원 지원",
    image: "/images/hero.jpg",
    crumb: "지원하기",
  };
  if (!recruitment) {
    return (
      <SubPage {...frame} lead="다음 모집을 기다려 주세요">
        <section className="article apply-message">
          <h2>지금은 모집 기간이 아닙니다</h2>
          <p>다음 모집이 열리면 이 페이지에서 지원할 수 있습니다.</p>
        </section>
      </SubPage>
    );
  }

  const period = `${formatDateTime(recruitment.opens_at)} ~ ${formatDateTime(recruitment.closes_at)}`;
  const description = recruitment.description && (
    <p className="apply-description">{recruitment.description}</p>
  );
  return (
    <SubPage {...frame} lead={`모집 기간 ${period}`}>
      {getPhase(recruitment) === "open" ? (
        <ApplyForm
          recruitmentId={recruitment.id}
          title={recruitment.title}
          questions={recruitment.questions}
          retentionDays={recruitment.retention_days}
        >
          {description}
        </ApplyForm>
      ) : (
        <section className="article apply-message">
          <h2>아직 모집 시작 전입니다</h2>
          <p>{recruitment.title}</p>
          <p>{formatDateTime(recruitment.opens_at)}부터 이 페이지에서 지원서를 쓸 수 있습니다.</p>
          {description}
        </section>
      )}
    </SubPage>
  );
}
