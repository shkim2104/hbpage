import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { RESET_COOKIE, RESET_COOKIE_SECONDS } from "@/lib/password-reset";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";

/** 비밀번호 찾기 메일의 링크를 누르면 도착하는 곳. 전체 순서는 lib/password-reset.ts에 있다. */
export async function GET(request: NextRequest) {
  // 링크가 만료됐거나 이미 쓰였으면 Supabase가 code 없이 보낸다.
  const code = request.nextUrl.searchParams.get("code");
  if (!code || !isSupabaseConfigured) redirect("/forgot-password?notice=expired");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    // 대부분 메일을 요청한 브라우저가 아닌 곳에서 연 경우다. 짝이 되는 열쇠가 그 브라우저에만 있다.
    console.error("[비밀번호 찾기] 링크 확인 실패", error.code, error.message);
    redirect("/forgot-password?notice=other-browser");
  }

  (await cookies()).set(RESET_COOKIE, data.user.id, {
    httpOnly: true,
    // localhost는 https가 아니라서 배포한 곳에서만 켠다.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: RESET_COOKIE_SECONDS,
  });
  redirect("/reset-password");
}
