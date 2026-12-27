"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="auth__form">
      <label className="field">
        <span className="field__label">이메일</span>
        <input
          className="input"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="이메일을 입력하세요"
          required
        />
      </label>
      <label className="field">
        <span className="field__label">비밀번호</span>
        <input
          className="input"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="비밀번호를 입력하세요"
          required
        />
      </label>
      {state && (
        <p className="form-error" role="alert">
          {state.message}
        </p>
      )}
      <button className="button button--block" disabled={pending}>
        {pending ? "로그인하는 중" : "로그인"}
      </button>
    </form>
  );
}
