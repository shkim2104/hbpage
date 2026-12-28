"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { signUp } from "../actions";

const fields = [
  {
    label: "이름",
    name: "name",
    type: "text",
    placeholder: "이름을 입력하세요",
    autoComplete: "name",
    maxLength: 50,
  },
  {
    label: "이메일",
    name: "email",
    type: "email",
    placeholder: "name@example.com",
    autoComplete: "username",
    maxLength: 200,
  },
  {
    label: "비밀번호",
    name: "password",
    type: "password",
    placeholder: "10자 이상 입력하세요",
    autoComplete: "new-password",
    minLength: 10,
  },
  {
    label: "비밀번호 확인",
    name: "password_confirm",
    type: "password",
    placeholder: "비밀번호를 한 번 더 입력하세요",
    autoComplete: "new-password",
    minLength: 10,
  },
];

function MailSentMessage({ email }: { email: string }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <>
      <h1 ref={headingRef} tabIndex={-1}>
        메일을 확인해 주세요
      </h1>
      <p className="auth__lead">
        <strong>{email}</strong>로 확인 메일을 보냈습니다. 메일에 있는 링크를 누르면 가입이
        끝납니다. 이미 가입한 이메일이면 메일이 가지 않으니 로그인해 주세요.
      </p>
      <Link className="button button--outline button--block" href="/login">
        로그인으로
      </Link>
    </>
  );
}

export function SignUpForm() {
  const [state, submit, pending] = useActionState(signUp, null);

  if (state && "sentTo" in state) return <MailSentMessage email={state.sentTo} />;

  return (
    <>
      <h1>회원가입</h1>
      <p className="auth__lead">이메일로 계정을 만듭니다</p>
      <form
        // 자바스크립트가 준비되기 전에 제출돼도 비밀번호가 주소에 남지 않게 한다.
        method="post"
        className="auth__form"
        onSubmit={(event) => {
          // action 속성을 쓰면 오류가 났을 때 작성한 내용이 지워지므로 직접 제출한다.
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => submit(formData));
        }}
      >
        {fields.map(({ label, ...input }) => (
          <label key={input.name} className="field">
            <span className="field__label">{label}</span>
            <input className="input" required {...input} />
          </label>
        ))}
        <section className="consent">
          <h2>개인정보 수집 및 이용 안내</h2>
          <dl>
            <dt>수집 항목</dt>
            <dd>이름, 이메일, 비밀번호</dd>
            <dt>이용 목적</dt>
            <dd>회원 확인과 로그인</dd>
            <dt>보관 기간</dt>
            <dd>탈퇴할 때까지 보관한 뒤 바로 삭제합니다</dd>
          </dl>
          <p>
            동의하지 않을 수 있으며, 동의하지 않으면 가입할 수 없습니다. 만 14세 미만은 가입할 수
            없습니다.{" "}
            <Link href="/privacy" target="_blank">
              개인정보 처리방침 보기
              <span className="sr-only">새 창</span>
            </Link>
          </p>
          <label className="checkbox">
            <input type="checkbox" name="consent" required />
            개인정보 수집 및 이용에 동의합니다
          </label>
        </section>
        {state && (
          <p className="form-error" role="alert">
            {state.message}
          </p>
        )}
        <button className="button button--block" disabled={pending}>
          {pending ? "가입하는 중" : "가입하기"}
        </button>
      </form>
      <p className="auth__links">
        <span>이미 계정이 있나요?</span>
        <Link href="/login">로그인</Link>
      </p>
    </>
  );
}
