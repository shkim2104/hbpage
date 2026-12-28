"use client";

import { useActionState } from "react";
import { deleteAccount } from "../actions";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState(deleteAccount, null);
  return (
    <form
      action={action}
      className="auth__form"
      onSubmit={(event) => {
        if (!confirm("탈퇴하면 계정과 회원 정보가 바로 삭제되고 되돌릴 수 없습니다. 탈퇴할까요?")) {
          event.preventDefault();
        }
      }}
    >
      <p>
        계정과 회원 정보가 바로 삭제되고 되돌릴 수 없습니다. 신입 부원 지원서는 따로 보관되며,
        모집할 때 안내한 기간이 지나면 삭제됩니다.
      </p>
      <label className="field">
        <span className="field__label">비밀번호</span>
        <input
          className="input"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="확인을 위해 비밀번호를 입력하세요"
          required
        />
      </label>
      {state && (
        <p className="form-error" role="alert">
          {state.message}
        </p>
      )}
      <button className="button button--danger button--block" disabled={pending}>
        {pending ? "탈퇴하는 중" : "탈퇴하기"}
      </button>
    </form>
  );
}
