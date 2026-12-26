import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime, type Application, type Recruitment } from "@/lib/recruitment";
import { DeleteApplicationsButton, StatusSelect } from "./controls";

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
      <div className="head">
        <div>
          <h1>{r.title}</h1>
          <p className="muted">
            {formatDateTime(r.opens_at)}부터 {formatDateTime(r.closes_at)}까지, {r.is_published ? "공개" : "비공개"}
          </p>
        </div>
        <div className="actions">
          <Link className="button plain" href={`/admin/recruitments/${id}/edit`}>모집 수정</Link>
          <a className="button plain" href={`/admin/recruitments/${id}/export`}>엑셀용 파일 받기</a>
          <DeleteApplicationsButton recruitmentId={id} count={list.length} />
        </div>
      </div>
      <h2>지원서 {list.length}건</h2>
      <ul className="list">
        {list.map((a) => (
          <li key={a.id}>
            <div className="item">
              <div>
                <strong>{a.name}</strong>
                <p className="muted">{a.student_id}, {a.phone}, {a.email}</p>
              </div>
              <StatusSelect applicationId={a.id} name={a.name} status={a.status} />
            </div>
            <details>
              <summary>답변 보기</summary>
              <dl className="answers">
                <dt>접수 시각</dt>
                <dd>{formatDateTime(a.created_at)}</dd>
                {a.answers.map((answer) => (
                  <div key={answer.id}>
                    <dt>{answer.label}</dt>
                    <dd>{answer.value || "답변 없음"}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
