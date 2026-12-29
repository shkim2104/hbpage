"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { requestPasswordReset } from "../actions";

function MailSentMessage({ email }: { email: string }) {
  // 화면이 통째로 바뀌므로 화면 낭독기가 새 제목부터 읽게 초점을 옮긴다.
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <>
      <h1 ref={headingRef} tabIndex={-1}>
        메일을 확인해 주세요
      </h1>
      <p className="auth__lead">
        <strong>{email}</strong>로 가입한 계정이 있으면 비밀번호를 바꾸는 링크를 보냈습니다. 지금 이
        브라우저에서 링크를 열어 주세요. 메일이 보이지 않으면 스팸함도 확인해 주세요.
      </p>
      <Link className="button button--outline button--block" href="/login">
        로그인으로
      </Link>
    </>
  );
}

export function ForgotPasswordForm({ notice }: { notice?: string }) {
  const [state, action, pending] = useActionState(requestPasswordReset, null);

  if (state && "sentTo" in state) return <MailSentMessage email={state.sentTo} />;

  return (
    <>
      <h1>비밀번호 찾기</h1>
      <p className="auth__lead">가입한 이메일로 비밀번호를 바꾸는 링크를 보냅니다</p>
      {notice && (
        <p className="pending-notice" role="status">
          {notice}
        </p>
      )}
      <form action={action} className="auth__form">
        <label className="field">
          <span className="field__label">이메일</span>
          <input
            className="input"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="가입한 이메일을 입력하세요"
            maxLength={200}
            required
          />
        </label>
        {state && (
          <p className="form-error" role="alert">
            {state.message}
          </p>
        )}
        <button className="button button--block" disabled={pending}>
          {pending ? "보내는 중" : "메일 받기"}
        </button>
      </form>
      <p className="auth__links">
        <Link href="/login">로그인으로</Link>
      </p>
    </>
  );
}
