import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";

/** 가입 확인 메일의 링크를 누르면 Supabase가 이메일을 확인한 뒤 여기로 보낸다. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code || !isSupabaseConfigured) redirect("/login?notice=link-expired");

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  // 가입한 브라우저가 아닌 곳에서 열면 바로 로그인되지는 않지만 이메일 확인은 끝난 상태다.
  redirect(error ? "/login?notice=confirmed" : "/");
}
