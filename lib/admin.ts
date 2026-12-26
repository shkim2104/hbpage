import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "./supabase";

/** 임원진이 아니면 로그인 화면으로 보낸다. DB의 RLS가 같은 조건을 한 번 더 확인한다. */
export async function requireAdmin() {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");

  const { data: admin, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (error) throw new Error(`임원진 확인 실패: ${error.message}`);
  if (!admin) redirect("/admin/login");
  return { supabase, user: data.user };
}
