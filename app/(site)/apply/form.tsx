"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { RequiredMark } from "@/components/ui";
import type { Question } from "@/lib/recruitment";
import { submitApplication } from "./actions";

function FieldLabel({ required, children }: { required: boolean; children: React.ReactNode }) {
  return (
    <span className="field__label">
      {children}
      {required ? <RequiredMark /> : <span className="field__optional">선택</span>}
    </span>
  );
}

function QuestionField({ question }: { question: Question }) {
  const props = {
    className: "input",
    name: `answer:${question.id}`,
    required: question.required,
    maxLength: 2000,
  };
  return (
    <label className={`field ${question.type === "long" ? "is-full" : ""}`}>
      <FieldLabel required={question.required}>{question.label}</FieldLabel>
      {question.type === "long" ? (
        <textarea {...props} placeholder="내용을 입력하세요" />
      ) : question.type === "select" ? (
        <select className="input" name={props.name} required={props.required} defaultValue="">
          <option value="">선택해 주세요</option>
          {question.options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input {...props} placeholder="내용을 입력하세요" />
      )}
    </label>
  );
}

function SubmittedMessage() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  // 긴 지원서가 짧은 안내로 바뀌므로 안내가 보이는 곳으로 옮긴다.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "center" });
  }, []);
  return (
    <section className="article apply-message">
      <h2 ref={headingRef} tabIndex={-1}>
        지원서를 제출했습니다
      </h2>
      <p>지원해 주셔서 감사합니다. 결과는 적어 주신 연락처로 안내합니다.</p>
      <Link className="button button--outline" href="/">
        홈으로
      </Link>
    </section>
  );
}

export function ApplyForm(props: {
  recruitmentId: string;
  title: string;
  questions: Question[];
  retentionDays: number;
  children: React.ReactNode;
}) {
  const [state, submit, pending] = useActionState(
    submitApplication.bind(null, props.recruitmentId),
    null,
  );

  if (state?.ok) return <SubmittedMessage />;

  return (
    <div className="article">
      <header className="article__head apply-head">
        <h2>지원서 작성</h2>
        <p>
          <strong>{props.title}</strong>
        </p>
        {props.children}
        <p>별표가 있는 항목은 꼭 적어주세요. 결과는 적어주신 연락처로 안내합니다.</p>
      </header>
      <form
        className="form-grid"
        onSubmit={(event) => {
          // action 속성을 쓰면 오류가 났을 때 작성한 내용이 지워지므로 직접 제출한다.
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => submit(formData));
        }}
      >
        <label className="field">
          <FieldLabel required>이름</FieldLabel>
          <input
            className="input"
            name="name"
            autoComplete="name"
            placeholder="이름을 입력하세요"
            required
            maxLength={50}
          />
        </label>
        <label className="field">
          <FieldLabel required>학번</FieldLabel>
          <input
            className="input"
            name="student_id"
            inputMode="numeric"
            pattern="[0-9]{8}"
            title="숫자 8자리"
            placeholder="숫자 8자리"
            required
          />
        </label>
        <label className="field">
          <FieldLabel required>연락처</FieldLabel>
          <input
            className="input"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="010-0000-0000"
            required
            maxLength={20}
          />
        </label>
        <label className="field">
          <FieldLabel required>이메일</FieldLabel>
          <input
            className="input"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            required
            maxLength={200}
          />
        </label>

        {props.questions.map((question) => (
          <QuestionField key={question.id} question={question} />
        ))}

        <section className="consent is-full">
          <h3>개인정보 수집 및 이용 안내</h3>
          <dl>
            <dt>수집 항목</dt>
            <dd>이름, 학번, 연락처, 이메일, 지원서에 적은 답변</dd>
            <dt>이용 목적</dt>
            <dd>신입 부원 선발과 결과 안내</dd>
            <dt>보관 기간</dt>
            <dd>모집 마감 후 {props.retentionDays}일까지 보관한 뒤 삭제합니다</dd>
          </dl>
          <p>동의하지 않을 수 있으며, 동의하지 않으면 지원서를 제출할 수 없습니다.</p>
          <label className="checkbox">
            <input type="checkbox" name="consent" required />
            개인정보 수집 및 이용에 동의합니다
          </label>
        </section>

        {state && (
          <p className="form-error is-full" role="alert">
            {state.message}
          </p>
        )}
        <button className="button button--block is-full" disabled={pending}>
          {pending ? "제출하는 중" : "지원서 제출"}
        </button>
      </form>
    </div>
  );
}
