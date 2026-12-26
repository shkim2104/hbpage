"use client";

import { startTransition, useActionState } from "react";
import type { Question } from "@/lib/recruitment";
import { submitApplication } from "./actions";

function QuestionField({ question }: { question: Question }) {
  const props = { name: `answer:${question.id}`, required: question.required, maxLength: 2000 };
  return (
    <label className="field">
      <span>
        {question.label}
        {!question.required && <em>선택</em>}
      </span>
      {question.type === "long" ? (
        <textarea rows={6} {...props} />
      ) : question.type === "select" ? (
        <select name={props.name} required={props.required} defaultValue="">
          <option value="">선택해 주세요</option>
          {question.options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input {...props} />
      )}
    </label>
  );
}

export function ApplyForm(props: {
  recruitmentId: string;
  questions: Question[];
  retentionDays: number;
}) {
  const [state, submit, pending] = useActionState(
    submitApplication.bind(null, props.recruitmentId),
    null,
  );

  if (state?.ok) {
    return (
      <section className="panel" role="status">
        <h2>지원서를 제출했습니다</h2>
        <p>지원해 주셔서 감사합니다. 결과는 적어 주신 연락처로 안내합니다.</p>
      </section>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        // action 속성을 쓰면 오류가 났을 때 작성한 내용이 지워지므로 직접 제출한다.
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => submit(formData));
      }}
    >
      <label className="field">
        <span>이름</span>
        <input name="name" autoComplete="name" required maxLength={50} />
      </label>
      <label className="field">
        <span>학번</span>
        <input name="student_id" inputMode="numeric" pattern="[0-9]{8}" title="숫자 8자리" required />
      </label>
      <label className="field">
        <span>연락처</span>
        <input name="phone" type="tel" autoComplete="tel" placeholder="010-0000-0000" required maxLength={20} />
      </label>
      <label className="field">
        <span>이메일</span>
        <input name="email" type="email" autoComplete="email" required maxLength={200} />
      </label>

      {props.questions.map((question) => (
        <QuestionField key={question.id} question={question} />
      ))}

      <section className="consent">
        <h2>개인정보 수집 및 이용 안내</h2>
        <dl>
          <dt>수집 항목</dt>
          <dd>이름, 학번, 연락처, 이메일, 지원서에 적은 답변</dd>
          <dt>이용 목적</dt>
          <dd>신입부원 선발과 결과 안내</dd>
          <dt>보관 기간</dt>
          <dd>모집 마감 후 {props.retentionDays}일까지 보관한 뒤 삭제합니다</dd>
        </dl>
        <p>동의하지 않을 수 있으며, 동의하지 않으면 지원서를 제출할 수 없습니다.</p>
        <label className="check">
          <input type="checkbox" name="consent" required />
          개인정보 수집 및 이용에 동의합니다
        </label>
      </section>

      {state && <p className="error" role="alert">{state.message}</p>}
      <button className="button" disabled={pending}>{pending ? "제출하는 중" : "지원서 제출"}</button>
    </form>
  );
}
