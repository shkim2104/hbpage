import type { Metadata } from "next";
import Link from "next/link";
import { requireAccount } from "@/lib/account";
import { formatDateTime } from "@/lib/recruitment";
import { signOut } from "../actions";
import { DeleteAccountForm } from "./delete-form";

export const metadata: Metadata = { title: "내 정보" };

export default async function AccountPage() {
  const { user, name, joinedAt, isAdmin } = await requireAccount();
  return (
    <main id="main" className="auth" tabIndex={-1}>
      <h1>내 정보</h1>
      <dl className="fact-table account__facts">
        <div>
          <dt>이름</dt>
          <dd>{name}</dd>
        </div>
        <div>
          <dt>이메일</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt>가입한 때</dt>
          <dd>{formatDateTime(joinedAt)}</dd>
        </div>
      </dl>
      <form action={signOut}>
        <button className="button button--outline button--block">로그아웃</button>
      </form>
      <section className="account__leave">
        <h2>회원 탈퇴</h2>
        {isAdmin ? (
          <p>관리자는 관리자 권한을 내려놓은 뒤에 탈퇴할 수 있습니다.</p>
        ) : (
          <DeleteAccountForm />
        )}
      </section>
      <p className="auth__links">
        <Link href="/privacy">개인정보 처리방침</Link>
      </p>
    </main>
  );
}
