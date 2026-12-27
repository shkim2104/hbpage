import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient, isSupabaseConfigured } from "./supabase";

const LOGIN_PATH = "/login";

async function findAdmin() {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const { data: admin, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (error) throw new Error(`임원진 확인 실패: ${error.message}`);
  return admin ? { supabase, user: data.user } : null;
}

/**
 * 임원진이 아니면 로그인 화면으로 보낸다. DB의 RLS가 같은 조건을 한 번 더 확인한다.
 * 레이아웃과 페이지가 함께 불러도 요청마다 한 번만 조회한다.
 */
export const requireAdmin = cache(async () => {
  const admin = await findAdmin();
  if (!admin) redirect(LOGIN_PATH);
  return admin;
});

export function displayName(user: User) {
  const name: unknown = user.user_metadata.name;
  return typeof name === "string" && name.trim() ? name.trim() : "관리자";
}

/** 화면 표시용 정보. 관리자가 아니면 돌려보내지 않고 null을 준다. */
export async function getAdminAccount() {
  const admin = await findAdmin();
  return admin && { name: displayName(admin.user) };
}
