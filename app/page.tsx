import Link from "next/link";
import { getCurrentRecruitment } from "@/lib/current-recruitment";
import { formatDateTime, getPhase } from "@/lib/recruitment";

// 디자인이 확정되기 전까지 쓰는 임시 메인 화면.
export default async function Home() {
  const recruitment = await getCurrentRecruitment();
  return (
    <main className="narrow">
      <p className="brand">한방스윙스</p>
      <h1>홈페이지를 준비하고 있습니다</h1>
      {recruitment ? (
        <section className="panel">
          <h2>{recruitment.title}</h2>
          <p className="muted">
            {formatDateTime(recruitment.opens_at)}부터 {formatDateTime(recruitment.closes_at)}까지
          </p>
          <Link className="button" href="/apply">
            {getPhase(recruitment) === "open" ? "지원하기" : "모집 안내 보기"}
          </Link>
        </section>
      ) : (
        <p className="lead">지금은 모집 기간이 아닙니다.</p>
      )}
    </main>
  );
}
