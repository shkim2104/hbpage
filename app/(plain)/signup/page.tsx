import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { signupEnabled } from "@/lib/features";

export const metadata: Metadata = { title: "회원가입" };

const fields = [
  { label: "이름", type: "text", placeholder: "이름을 입력하세요" },
  { label: "이메일", type: "email", placeholder: "name@example.com" },
  { label: "비밀번호", type: "password", placeholder: "비밀번호를 입력하세요" },
  { label: "비밀번호 확인", type: "password", placeholder: "비밀번호를 한 번 더 입력하세요" },
];

export default function SignupPage() {
  if (!signupEnabled) notFound();
  return (
    <main id="main" className="auth" tabIndex={-1}>
      <h1>회원가입</h1>
      <p className="auth__lead">이메일로 계정을 만듭니다</p>
      <form aria-describedby="signup-pending">
        <p id="signup-pending" className="pending-notice">
          회원가입은 아직 준비 중입니다. 지금은 내용을 적거나 가입할 수 없습니다.
        </p>
        <fieldset disabled className="auth__form">
          {fields.map(({ label, type, placeholder }) => (
            <label key={label} className="field">
              <span className="field__label">{label}</span>
              <input className="input" type={type} placeholder={placeholder} autoComplete="off" />
            </label>
          ))}
          <label className="checkbox">
            <input type="checkbox" />
            개인정보 수집 및 이용에 동의합니다
          </label>
          <button className="button button--block">가입하기</button>
        </fieldset>
      </form>
      <p className="auth__links">
        <span>이미 계정이 있나요?</span>
        <Link href="/login">로그인</Link>
      </p>
    </main>
  );
}
