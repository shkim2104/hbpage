import type { Outcome, ScheduleKind } from "./content/types";
import { todayInKorea } from "./dates";

/**
 * 일정 한 줄의 모양과 판단 규칙. 방문자 화면(lib/games.ts)과 관리자 화면이 함께 쓴다.
 * 브라우저에서도 쓰므로 DB를 읽는 코드는 여기에 넣지 않는다.
 */

/** events 표의 한 줄. 칸을 바꾸면 supabase/migrations와 여기를 함께 고친다. */
export type EventRow = {
  id: number;
  kind: ScheduleKind;
  title: string;
  event_date: string;
  /** DB는 "18:00:00"처럼 초까지 준다. 화면에는 shortTime()으로 줄여 쓴다. */
  event_time: string | null;
  venue: string;
  competition: string;
  score_us: number | null;
  score_them: number | null;
  scoredit_url: string | null;
};

export const EVENT_COLUMNS =
  "id, kind, title, event_date, event_time, venue, competition, score_us, score_them, scoredit_url";

/** 시간을 정하지 않았으면 빈 글자 */
export const shortTime = (time: string | null) => time?.slice(0, 5) ?? "";

export const hasResult = (row: EventRow) => row.score_us !== null && row.score_them !== null;

/** 날짜는 "YYYY-MM-DD"라서 글자 비교가 날짜 비교와 같다. */
export const isUpcoming = (row: EventRow) => !hasResult(row) && row.event_date >= todayInKorea();

/** 이미 치렀거나 오늘 치르는데 아직 결과를 넣지 않은 경기 */
export const isWaitingResult = (row: EventRow) =>
  row.kind === "경기" && !hasResult(row) && row.event_date <= todayInKorea();

export const outcomeOf = (us: number, them: number): Outcome =>
  us > them ? "승" : us < them ? "패" : "무";
