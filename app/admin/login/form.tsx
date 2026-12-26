"use client";

import { useActionState } from "react";
import { signIn } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action}>
      <label className="field">
        <span>이메일</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        <span>비밀번호</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state && <p className="error" role="alert">{state.message}</p>}
      <button className="button" disabled={pending}>로그인</button>
    </form>
  );
}
