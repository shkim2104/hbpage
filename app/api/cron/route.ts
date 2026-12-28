import { createClient, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * 무료 DB가 미사용으로 멈추지 않도록 하루 한 번 조회한다.
 * 보관 기간이 지난 개인정보는 DB의 예약 작업이 지운다(private.purge_expired_data).
 */
export async function GET() {
  if (!isSupabaseConfigured) return Response.json({ ok: false }, { status: 503 });
  const supabase = await createClient();
  const { error } = await supabase.from("recruitments").select("id").limit(1);
  if (error) {
    console.error("DB 조회 실패", error.code, error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
