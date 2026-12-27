import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime, type Application, type Recruitment } from "@/lib/recruitment";
import { AdminHead, Panel } from "../../admin-ui";
import { PhaseBadge } from "../phase";
import { ApplicationsPanel, DeleteApplicationsButton } from "./applications";

export const metadata: Metadata = { title: "모집과 지원서" };

export default async function RecruitmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [recruitment, applications] = await Promise.all([
    supabase.from("recruitments").select("*").eq("id", id).maybeSingle<Recruitment>(),
    supabase
      .from("applications")
      .select("*")
      .eq("recruitment_id", id)
      .order("created_at")
      .returns<Application[]>(),
  ]);
  if (!recruitment.data) notFound();
  if (applications.error) throw new Error(`지원서 조회 실패: ${applications.error.message}`);
  const r = recruitment.data;
  const list = applications.data;

  return (
    <>
      <p className="admin-back">
        <Link href="/admin/recruitments">모집 목록</Link>
      </p>
      <AdminHead title="모집과 지원서">
        <a className="button button--outline" href={`/admin/recruitments/${id}/export`}>
          엑셀용 파일 받기
        </a>
        <Link className="button button--outline" href={`/admin/recruitments/${id}/edit`}>
          모집 수정
        </Link>
        <Link className="button" href="/admin/recruitments/new">
          새 모집 만들기
        </Link>
      </AdminHead>
      <Panel title={r.title} aside={<PhaseBadge recruitment={r} />}>
        <p className="panel__note">
          {formatDateTime(r.opens_at)} ~ {formatDateTime(r.closes_at)}, 지원서 {list.length}건
        </p>
      </Panel>
      <ApplicationsPanel applications={list} />
      <div className="danger-zone">
        <p>지원서를 모두 지우면 되돌릴 수 없습니다. 먼저 엑셀용 파일을 받아 두세요.</p>
        <DeleteApplicationsButton recruitmentId={id} count={list.length} />
      </div>
    </>
  );
}
