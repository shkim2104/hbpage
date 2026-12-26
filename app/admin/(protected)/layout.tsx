import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { signOut } from "../actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="bar">
        <Link className="brand" href="/admin">한방스윙스 관리자</Link>
        <Link href="/">홈페이지 보기</Link>
        <form action={signOut}>
          <button className="button plain small">로그아웃</button>
        </form>
      </header>
      <main className="wide">{children}</main>
    </>
  );
}
