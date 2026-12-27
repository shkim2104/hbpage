import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loginEnabled, signupEnabled } from "@/lib/features";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  if (!loginEnabled) notFound();
  return (
    <main id="main" className="auth" tabIndex={-1}>
      <h1>로그인</h1>
      <p className="auth__lead">한방스윙스 계정으로 로그인하세요</p>
      <LoginForm />
      <p className="auth__links">
        <span>비밀번호 찾기 준비 중</span>
        {signupEnabled && <Link href="/signup">회원가입</Link>}
      </p>
    </main>
  );
}
