import { requireAdmin } from "./admin";
import { EVENT_COLUMNS, type EventRow } from "./event";

/**
 * 관리자 화면에 쓸 일정을 최근 날짜부터 모두 읽는다. 임원진이 아니면 로그인 화면으로 보낸다.
 * 방문자 화면(lib/games.ts)과 달리 미리 만들어 두지 않고 열 때마다 읽으므로 방금 저장한 것이 바로 보인다.
 */
export async function readAdminEvents(): Promise<EventRow[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("events")
    .select(EVENT_COLUMNS)
    .order("event_date", { ascending: false })
    .order("event_time", { ascending: false })
    .order("id", { ascending: false })
    .returns<EventRow[]>();
  // PGRST205가 나오면 events 표가 없는 것이다. supabase/migrations의 events 파일을 실행한다.
  if (error) throw new Error(`관리자 일정 조회 실패: ${error.code} ${error.message}`);
  return data;
}
