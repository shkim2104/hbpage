import type { Recruitment } from "./recruitment";
import { createClient, isSupabaseConfigured } from "./supabase";

/** 지금 받고 있는 모집, 없으면 가장 가까운 예정 모집. */
export async function getCurrentRecruitment(): Promise<Recruitment | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("recruitments")
    .select("*")
    .eq("is_published", true)
    .gt("closes_at", new Date().toISOString())
    .order("opens_at")
    .limit(1)
    .maybeSingle<Recruitment>();
  if (error) throw new Error(`모집 공고 조회 실패: ${error.message}`);
  return data;
}
