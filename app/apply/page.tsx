import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentRecruitment } from "@/lib/current-recruitment";
import { formatDateTime, getPhase } from "@/lib/recruitment";
import { ApplyForm } from "./form";

export const metadata: Metadata = { title: "신입부원 지원" };

export default async function ApplyPage() {
  const recruitment = await getCurrentRecruitment();
  if (!recruitment) {
    return (
      <main className="narrow">
        <Link className="brand" href="/">한방스윙스</Link>
        <h1>지금은 모집 기간이 아닙니다</h1>
        <p className="lead">다음 모집이 열리면 이 페이지에서 지원할 수 있습니다.</p>
      </main>
    );
  }
  return (
    <main className="narrow">
      <Link className="brand" href="/">한방스윙스</Link>
      <h1>{recruitment.title}</h1>
      <p className="muted">
        {formatDateTime(recruitment.opens_at)}부터 {formatDateTime(recruitment.closes_at)}까지
      </p>
      {recruitment.description && <p className="lead prewrap">{recruitment.description}</p>}
      {getPhase(recruitment) === "open" ? (
        <ApplyForm
          recruitmentId={recruitment.id}
          questions={recruitment.questions}
          retentionDays={recruitment.retention_days}
        />
      ) : (
        <p className="notice">아직 모집 시작 전입니다. 시작 시각 이후에 지원서가 열립니다.</p>
      )}
    </main>
  );
}
