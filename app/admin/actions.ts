"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { loginEnabled } from "@/lib/features";
import { fromKstInput, STATUS_LABELS, type Question } from "@/lib/recruitment";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";

export type FormState = { message: string } | null;

export async function signIn(_previous: FormState, formData: FormData): Promise<FormState> {
  if (!loginEnabled) return { message: "지금은 로그인할 수 없습니다." };
  if (!isSupabaseConfigured) return { message: "아직 데이터베이스가 연결되지 않았습니다." };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (error) {
    if (error.code === "invalid_credentials") {
      return { message: "이메일 또는 비밀번호가 맞지 않습니다." };
    }
    console.error("로그인 실패", error.code, error.message);
    return { message: "로그인하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!admin) {
    await supabase.auth.signOut({ scope: "local" });
    return { message: "임원진으로 등록되지 않은 계정입니다." };
  }
  redirect("/admin");
}

export async function signOut() {
  const { supabase } = await requireAdmin();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}

function parseQuestions(json: string): Question[] | null {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  if (!Array.isArray(raw) || raw.length > 30) return null;
  const questions: Question[] = [];
  for (const item of raw as Partial<Question>[]) {
    const label = String(item?.label ?? "").trim();
    const type = item?.type;
    if (!item?.id || !label || label.length > 200) return null;
    if (type !== "short" && type !== "long" && type !== "select") return null;
    const options =
      type === "select" && Array.isArray(item.options)
        ? item.options.map((option) => String(option).trim()).filter(Boolean)
        : [];
    if (type === "select" && options.length === 0) return null;
    questions.push({ id: String(item.id), label, type, required: item.required === true, options });
  }
  return questions;
}

export async function saveRecruitment(
  id: string | null,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const opensAt = fromKstInput(String(formData.get("opens_at")));
  const closesAt = fromKstInput(String(formData.get("closes_at")));
  if (!opensAt || !closesAt || opensAt >= closesAt) {
    return { message: "마감 시각은 시작 시각보다 늦어야 합니다." };
  }
  const questions = parseQuestions(String(formData.get("questions")));
  if (!questions) {
    return { message: "질문 내용을 모두 적고, 선택형 질문에는 선택지를 하나 이상 넣어 주세요." };
  }

  const values = {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    opens_at: opensAt,
    closes_at: closesAt,
    retention_days: Number(formData.get("retention_days")),
    questions,
    is_published: formData.get("is_published") === "on",
  };
  const table = supabase.from("recruitments");
  const { data, error } = await (id ? table.update(values).eq("id", id) : table.insert(values))
    .select("id")
    .single();
  if (error) {
    console.error("모집 저장 실패", error.code, error.message);
    return { message: "저장하지 못했습니다. 입력한 내용을 확인해 주세요." };
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/recruitments/${data.id}`);
}

export async function updateStatus(applicationId: string, status: string) {
  if (!Object.hasOwn(STATUS_LABELS, status)) throw new Error("알 수 없는 상태");
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("applications").update({ status }).eq("id", applicationId);
  if (error) throw new Error(`상태 변경 실패: ${error.message}`);
  revalidatePath("/admin", "layout");
}

export async function deleteApplications(recruitmentId: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("applications")
    .delete()
    .eq("recruitment_id", recruitmentId);
  if (error) throw new Error(`지원서 삭제 실패: ${error.message}`);
  revalidatePath("/admin", "layout");
}
