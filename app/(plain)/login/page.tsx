import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loginEnabled, signupEnabled } from "@/lib/features";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "로그인" };

/** 가입 확인 메일의 링크를 누르거나(app/auth/confirm) 비밀번호를 바꾼 뒤에 보여 줄 안내 */
const NOTICES = new Map([
  ["confirmed", "이메일 확인이 끝났습니다. 로그인해 주세요."],
  ["password-changed", "비밀번호를 바꿨습니다. 새 비밀번호로 로그인해 주세요."],
  [
    "link-expired",
    "확인 링크가 만료되었거나 이미 사용되었습니다. 로그인되지 않으면 다시 가입해 주세요.",
  ],
]);

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (!loginEnabled) notFound();
  const notice = NOTICES.get(String((await searchParams).notice));
  return (
    <main id="main" className="auth" tabIndex={-1}>
      <h1>로그인</h1>
      <p className="auth__lead">한방스윙스 계정으로 로그인하세요</p>
      {notice && (
        <p className="pending-notice" role="status">
          {notice}
        </p>
      )}
      <LoginForm />
      <p className="auth__links">
        <Link href="/forgot-password">비밀번호 찾기</Link>
        {signupEnabled && <Link href="/signup">회원가입</Link>}
      </p>
    </main>
  );
}
