"use client";

import { startTransition, useActionState, useState } from "react";
import type { Question, QuestionType } from "@/lib/recruitment";
import { saveRecruitment } from "../../actions";

export type RecruitmentFormValues = {
  title: string;
  description: string;
  opensAt: string;
  closesAt: string;
  retentionDays: number;
  isPublished: boolean;
  questions: Question[];
};

export function RecruitmentForm({ id, initial }: { id: string | null; initial: RecruitmentFormValues }) {
  const [state, save, pending] = useActionState(saveRecruitment.bind(null, id), null);
  const [questions, setQuestions] = useState(initial.questions);

  const change = (index: number, patch: Partial<Question>) =>
    setQuestions(questions.map((q, i) => (i === index ? { ...q, ...patch } : q)));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        formData.set("questions", JSON.stringify(questions));
        startTransition(() => save(formData));
      }}
    >
      <label className="field">
        <span>제목</span>
        <input name="title" defaultValue={initial.title} required maxLength={100} />
      </label>
      <label className="field">
        <span>안내 글<em>선택</em></span>
        <textarea name="description" rows={5} defaultValue={initial.description} maxLength={5000} />
      </label>
      <div className="row">
        <label className="field">
          <span>시작 (한국 시간)</span>
          <input name="opens_at" type="datetime-local" defaultValue={initial.opensAt} required />
        </label>
        <label className="field">
          <span>마감 (한국 시간)</span>
          <input name="closes_at" type="datetime-local" defaultValue={initial.closesAt} required />
        </label>
      </div>
      <label className="field">
        <span>마감 후 지원서 보관 일수</span>
        <input name="retention_days" type="number" min={1} max={365} defaultValue={initial.retentionDays} required />
      </label>
      <p className="notice">
        이 기간은 지원자에게 안내되고, 기간이 지나면 지원서가 자동으로 삭제됩니다. 그 전에 엑셀용 파일을 내려받아 두세요.
      </p>

      <h2>질문</h2>
      <p className="muted">이름, 학번, 연락처, 이메일은 항상 받습니다.</p>
      <br />
      {questions.map((question, index) => (
        <fieldset key={question.id} className="question">
          <label className="field">
            <span>질문 {index + 1}</span>
            <input
              value={question.label}
              onChange={(e) => change(index, { label: e.target.value })}
              required
              maxLength={200}
            />
          </label>
          <label className="field">
            <span>답변 형식</span>
            <select
              value={question.type}
              onChange={(e) => change(index, { type: e.target.value as QuestionType })}
            >
              <option value="short">짧은 글</option>
              <option value="long">긴 글</option>
              <option value="select">선택형</option>
            </select>
          </label>
          {question.type === "select" && (
            <label className="field">
              <span>선택지 (한 줄에 하나씩)</span>
              <textarea
                rows={4}
                value={question.options.join("\n")}
                onChange={(e) => change(index, { options: e.target.value.split("\n") })}
                required
              />
            </label>
          )}
          <div className="actions">
            <label className="check">
              <input
                type="checkbox"
                checked={question.required}
                onChange={(e) => change(index, { required: e.target.checked })}
              />
              필수
            </label>
            <button
              type="button"
              className="button danger small"
              onClick={() => setQuestions(questions.filter((_, i) => i !== index))}
            >
              질문 삭제
            </button>
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        className="button plain"
        onClick={() =>
          setQuestions([
            ...questions,
            { id: crypto.randomUUID(), label: "", type: "short", required: false, options: [] },
          ])
        }
      >
        질문 추가
      </button>

      <p>
        <label className="check">
          <input type="checkbox" name="is_published" defaultChecked={initial.isPublished} />
          홈페이지에 공개
        </label>
      </p>
      {state && <p className="error" role="alert">{state.message}</p>}
      <button className="button" disabled={pending}>저장</button>
    </form>
  );
}
