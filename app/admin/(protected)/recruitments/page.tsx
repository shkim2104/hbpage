import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime, type Recruitment } from "@/lib/recruitment";
import { AdminHead } from "../admin-ui";
import { PhaseBadge } from "./phase";

export const metadata: Metadata = { title: "모집과 지원서" };

export default async function RecruitmentsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("recruitments")
    .select("*, applications(count)")
    .order("opens_at", { ascending: false })
    .returns<(Recruitment & { applications: { count: number }[] })[]>();
  if (error) throw new Error(`모집 목록 조회 실패: ${error.message}`);

  return (
    <>
      <AdminHead title="모집과 지원서">
        <Link className="button" href="/admin/recruitments/new">
          새 모집 만들기
        </Link>
      </AdminHead>
      {data.length === 0 && <p className="panel">아직 만든 모집이 없습니다.</p>}
      <ul className="recruitment-list">
        {data.map((recruitment) => (
          <li key={recruitment.id} className="panel">
            <div className="panel__head">
              <h2>
                <Link href={`/admin/recruitments/${recruitment.id}`}>{recruitment.title}</Link>
              </h2>
              <PhaseBadge recruitment={recruitment} />
            </div>
            <p className="panel__note">
              {formatDateTime(recruitment.opens_at)} ~ {formatDateTime(recruitment.closes_at)},
              지원서 {recruitment.applications[0].count}건
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
