import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="panel message-page">
      <h1>찾을 수 없습니다</h1>
      <p>지워졌거나 없는 내용입니다.</p>
      <Link className="button" href="/admin">
        관리자 홈으로
      </Link>
    </div>
  );
}
