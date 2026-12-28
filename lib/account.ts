import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient, isSupabaseConfigured } from "./supabase";

/** 로그인한 계정. 로그인하지 않았으면 null. 여러 곳에서 불러도 요청마다 한 번만 조회한다. */
export const getAccount = cache(async () => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  // 임원진에게는 RLS가 모든 회원을 보여 주므로 본인 것만 고른다.
  const userId = data.user.id;
  const [admin, member] = await Promise.all([
    supabase.from("admins").select("user_id").eq("user_id", userId).maybeSingle(),
    supabase.from("members").select("name, created_at").eq("user_id", userId).maybeSingle(),
  ]);
  const error = admin.error ?? member.error;
  if (error) throw new Error(`계정 확인 실패: ${error.message}`);

  const isAdmin = admin.data !== null;
  return {
    supabase,
    user: data.user,
    isAdmin,
    // Supabase 화면에서 직접 만든 계정에는 회원 정보가 없다.
    name: String(member.data?.name ?? (isAdmin ? "관리자" : "회원")),
    joinedAt: String(member.data?.created_at ?? data.user.created_at),
  };
});

/** 로그인하지 않았으면 로그인 화면으로 보낸다. */
export async function requireAccount() {
  const account = await getAccount();
  if (!account) redirect("/login");
  return account;
}
