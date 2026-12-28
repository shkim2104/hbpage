import type { Recruitment } from "./recruitment";
import { createPublicClient, isSupabaseConfigured } from "./supabase";

/** 지금 받고 있는 모집, 없으면 가장 가까운 예정 모집. */
export async function getCurrentRecruitment(): Promise<Recruitment | null> {
  if (!isSupabaseConfigured) return null;
  // 공개된 모집만 읽으므로 로그인 정보가 필요 없다. 미리 만들어 두는 공지 상세에서도 부를 수 있다.
  const { data, error } = await createPublicClient()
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
