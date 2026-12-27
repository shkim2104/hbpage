"use server";

import { createClient } from "@/lib/supabase";

export type ApplyState = { ok: boolean; message: string } | null;

const ERROR_MESSAGES: Record<string, string> = {
  closed: "모집이 마감되어 제출하지 못했습니다.",
  consent_required: "개인정보 수집에 동의해야 지원할 수 있습니다.",
  invalid_input:
    "입력한 내용을 다시 확인해 주세요. 학번은 숫자 8자리, 연락처는 휴대전화 번호여야 합니다.",
  answer_required: "필수 질문에 모두 답해 주세요.",
  already_applied:
    "이 학번으로 이미 제출된 지원서가 있습니다. 고칠 내용이 있으면 임원진에게 알려 주세요.",
};

export async function submitApplication(
  recruitmentId: string,
  _previous: ApplyState,
  formData: FormData,
): Promise<ApplyState> {
  const text = (name: string) => String(formData.get(name) ?? "");
  const answers: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (key.startsWith("answer:")) answers[key.slice("answer:".length)] = String(value);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_application", {
    p_recruitment_id: recruitmentId,
    p_name: text("name"),
    p_student_id: text("student_id"),
    p_phone: text("phone"),
    p_email: text("email"),
    p_answers: answers,
    p_consent: formData.get("consent") === "on",
  });
  if (!error) return { ok: true, message: "" };

  const known = ERROR_MESSAGES[error.message];
  if (!known) console.error("지원서 제출 실패", error.code, error.message);
  return { ok: false, message: known ?? "제출하지 못했습니다. 잠시 후 다시 시도해 주세요." };
}
