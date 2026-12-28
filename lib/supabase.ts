import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** 환경 변수를 아직 넣지 않은 첫 배포에서도 사이트가 열리게 한다. */
export const isSupabaseConfigured = supabaseUrl !== "" && supabaseKey !== "";

/**
 * 로그인과 상관없이 누구에게나 같은 내용을 읽을 때 쓴다. 쿠키를 읽지 않으므로 화면을 미리 만들어 둘 수 있다.
 * 관리자가 보는 중이어도 방문자 권한(anon)으로 읽으니 임시 저장한 글이 새어 나가지 않는다.
 */
export const createPublicClient = () =>
  createSupabaseClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

/** 지금 로그인한 사람의 권한으로 읽고 쓴다. 쿠키를 읽으므로 이것을 쓰는 화면은 요청마다 새로 만든다. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // 서버 컴포넌트에서는 쿠키를 쓸 수 없다. 세션 갱신은 proxy.ts가 맡는다.
        }
      },
    },
  });
}
