"use client";

import { useActionState } from "react";
import { resetPassword } from "../actions";

const fields = [
  { label: "새 비밀번호", name: "password", placeholder: "10자 이상 입력하세요" },
  {
    label: "새 비밀번호 확인",
    name: "password_confirm",
    placeholder: "비밀번호를 한 번 더 입력하세요",
  },
];

export function ResetPasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(resetPassword, null);
  return (
    <form action={action} className="auth__form">
      {/* 보이지 않는 칸. 브라우저의 비밀번호 저장 기능이 어느 계정의 비밀번호인지 알 수 있게 한다. */}
      <input hidden type="text" name="username" autoComplete="username" value={email} readOnly />
      {fields.map(({ label, ...input }) => (
        <label key={input.name} className="field">
          <span className="field__label">{label}</span>
          <input
            className="input"
            type="password"
            autoComplete="new-password"
            minLength={10}
            required
            {...input}
          />
        </label>
      ))}
      {state && (
        <p className="form-error" role="alert">
          {state.message}
        </p>
      )}
      <button className="button button--block" disabled={pending}>
        {pending ? "바꾸는 중" : "비밀번호 바꾸기"}
      </button>
    </form>
  );
}
