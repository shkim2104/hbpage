import { createClient, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** 하루 한 번 보관 기간이 지난 지원서를 지운다. 무료 DB가 미사용으로 멈추는 것도 줄여 준다. */
export async function GET() {
  if (!isSupabaseConfigured) return Response.json({ ok: false }, { status: 503 });
  const supabase = await createClient();
  const { error } = await supabase.rpc("purge_expired_applications");
  if (error) {
    console.error("보관 기간 만료 지원서 삭제 실패", error);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
