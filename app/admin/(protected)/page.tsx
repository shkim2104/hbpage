import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime, getPhase, type Recruitment } from "@/lib/recruitment";

const PHASE_LABELS = { upcoming: "시작 전", open: "모집 중", closed: "마감" };

export default async function AdminPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("recruitments")
    .select("*, applications(count)")
    .order("opens_at", { ascending: false })
    .returns<(Recruitment & { applications: { count: number }[] })[]>();
  if (error) throw new Error(`모집 목록 조회 실패: ${error.message}`);

  return (
    <>
      <div className="head">
        <h1>모집</h1>
        <Link className="button" href="/admin/recruitments/new">새 모집 만들기</Link>
      </div>
      {data.length === 0 && <p className="notice">아직 만든 모집이 없습니다.</p>}
      <ul className="list">
        {data.map((r) => (
          <li key={r.id} className="item">
            <div>
              <Link href={`/admin/recruitments/${r.id}`}><strong>{r.title}</strong></Link>
              <p className="muted">
                {formatDateTime(r.opens_at)}부터 {formatDateTime(r.closes_at)}까지
              </p>
            </div>
            <span>
              {r.is_published ? PHASE_LABELS[getPhase(r)] : "비공개"}, 지원서 {r.applications[0].count}건
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
