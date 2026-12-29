import { cache } from "react";
import type { Game, GameResult, ScheduleEvent } from "./content/types";
import { EVENT_COLUMNS, isUpcoming, outcomeOf, shortTime, type EventRow } from "./event";
import { createPublicClient, isSupabaseConfigured } from "./supabase";

/**
 * 방문자 화면이 경기 일정과 결과를 읽는 곳. 저장은 app/admin/(protected)/schedule/actions.ts가 한다.
 *
 * 자료가 화면에 나오기까지
 *   events 표 → 이 파일의 함수 → lib/content/index.ts → 메인, 경기 일정, 경기 결과
 *
 * 한 줄이 어디에 나오는지
 *   달력: 모두
 *   다가오는 경기: 종류가 경기이고, 점수가 없고, 날짜가 오늘이거나 그 뒤
 *   경기 결과: 점수가 있는 경기
 *   점수 없이 날짜만 지난 경기는 달력에만 나오고, 관리자 화면에서 결과를 기다린다.
 * 판단 규칙은 lib/event.ts에 있다.
 */

/**
 * 일정을 최근 날짜부터 모두 읽는다. cache()로 감싸 한 화면에서 여러 번 불러도 DB에는 한 번만 묻는다.
 * Supabase가 한 번에 1,000줄까지만 주므로, 그보다 많아지면 가장 오래된 일정부터 화면에서 빠진다.
 *
 * 오류가 나면 던진다. 이미 만들어 둔 화면이 있으면 Next.js가 그것을 계속 보여 준다.
 */
const readEvents = cache(async (): Promise<EventRow[]> => {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await createPublicClient()
    .from("events")
    .select(EVENT_COLUMNS)
    .order("event_date", { ascending: false })
    .order("event_time", { ascending: false })
    .order("id", { ascending: false })
    .returns<EventRow[]>();
  if (error) {
    // PGRST205: 표가 없다. 마이그레이션을 실행하기 전에도 배포할 수 있게 일정이 없는 것으로 본다.
    if (error.code === "PGRST205") {
      console.error("[일정 읽기] events 표가 없습니다. supabase/migrations를 실행하세요.");
      return [];
    }
    throw new Error(`일정 조회 실패: ${error.code} ${error.message}`);
  }
  return data;
});

const toGame = (row: EventRow): Game => ({
  id: row.id,
  date: row.event_date,
  time: shortTime(row.event_time),
  opponent: row.title,
  competition: row.competition,
  venue: row.venue,
});

/** 달력에 넣을 모든 일정. 이른 것부터 */
export async function getScheduleEvents(): Promise<ScheduleEvent[]> {
  return (await readEvents())
    .map((row) => ({
      id: row.id,
      kind: row.kind,
      title: row.title,
      date: row.event_date,
      time: shortTime(row.event_time),
      venue: row.venue,
    }))
    .reverse();
}

/** 다가오는 경기. 가까운 것부터 */
export async function getUpcomingGames(): Promise<Game[]> {
  return (await readEvents())
    .filter((row) => row.kind === "경기" && isUpcoming(row))
    .map(toGame)
    .reverse();
}

/** 결과를 넣은 경기. 최근 것부터. flatMap은 점수가 없는 줄을 건너뛰면서 모양을 바꾸는 데 쓴다. */
export async function getGameResults(): Promise<GameResult[]> {
  return (await readEvents()).flatMap((row) => {
    const { score_us: us, score_them: them } = row;
    if (us === null || them === null) return [];
    return {
      ...toGame(row),
      score: { us, them },
      outcome: outcomeOf(us, them),
      scoreditUrl: row.scoredit_url,
    };
  });
}
