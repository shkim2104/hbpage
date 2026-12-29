"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { SCHEDULE_KINDS, type ScheduleKind } from "@/lib/content/types";
import { isDate, todayInKorea } from "@/lib/dates";
import type { FormState } from "../../actions";

/**
 * 경기 일정과 결과를 저장하는 서버 함수 모음. /admin/schedule과 /admin/results가 함께 쓴다.
 *
 * 모든 함수가 같은 순서를 따른다.
 *   1. requireAdmin()으로 임원진인지 확인한다. 아니면 로그인 화면으로 간다.
 *   2. 받은 값을 확인하고 events 표에 저장한다. DB의 RLS가 권한을 한 번 더 확인한다.
 *   3. 방문자 화면을 새로 만든다.
 * 성공하면 null, 실패하면 화면에 보여 줄 안내 문장을 돌려준다.
 *
 * 오류 찾기: 자세한 원인은 Vercel의 Logs에 "[일정 …]"이나 "[경기 결과 …]"로 시작하는 줄로 남는다.
 */

const TRY_AGAIN = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";
const GONE = "이미 지워진 일정입니다. 화면을 새로고침해 주세요.";

/** 다음 경기는 메인에도 나오므로 사이트 전체를 새로 만들게 한다. */
const refreshSite = () => revalidatePath("/", "layout");

const reader = (formData: FormData) => (name: string) => String(formData.get(name) ?? "").trim();

/** 일정을 새로 만들거나(id가 null) 고친다. 점수는 건드리지 않는다. */
export async function saveEvent(id: number | null, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const text = reader(formData);
  const kind = text("kind") as ScheduleKind;
  const title = text("title");
  const date = text("event_date");
  const time = text("event_time");
  const venue = text("venue");
  const competition = text("competition");

  // 길이 제한은 DB의 check 조건과 같은 값이다. 여기서 먼저 걸러야 어디가 틀렸는지 알려 줄 수 있다.
  if (!SCHEDULE_KINDS.includes(kind)) return { message: "종류를 골라 주세요." };
  if (!isDate(date)) return { message: "날짜를 골라 주세요." };
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))
    return { message: "시간을 다시 적어 주세요." };
  if (!title || title.length > 50) {
    return { message: `${kind === "경기" ? "상대팀" : "일정 이름"}을 50자 안으로 적어 주세요.` };
  }
  if (venue.length > 50) return { message: "장소를 50자 안으로 적어 주세요." };
  if (competition.length > 50) return { message: "대회 이름을 50자 안으로 적어 주세요." };

  const row = {
    kind,
    title,
    event_date: date,
    event_time: time || null,
    venue,
    competition: kind === "경기" ? competition : "",
  };
  const table = supabase.from("events");
  const { data, error } = await (id === null ? table.insert(row) : table.update(row).eq("id", id))
    .select("id")
    .maybeSingle();
  if (error) {
    if (error.code === "23514" && error.message.includes("events_result_only_game")) {
      return {
        message:
          "결과가 있는 경기는 종류를 바꿀 수 없습니다. 경기 결과에서 결과를 먼저 지워 주세요.",
      };
    }
    console.error("[일정 저장] DB 오류", id, error.code, error.message);
    return { message: TRY_AGAIN };
  }
  if (!data) return { message: GONE };
  refreshSite();
  return null;
}

/** 일정을 지운다. 결과가 있으면 결과도 함께 사라진다. 화면에서 먼저 확인을 받는다. */
export async function deleteEvent(id: number): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) {
    console.error("[일정 삭제] DB 오류", id, error.code, error.message);
    return { message: "지우지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  refreshSite();
  return null;
}

/**
 * 경기 결과를 저장한다. id가 있으면 그 경기에 점수를 채우고, 없으면 일정에 없던 경기를 새로 만든다.
 * 승, 패, 무는 저장하지 않고 화면에서 점수로 계산한다(lib/event.ts의 outcomeOf).
 */
export async function saveResult(id: number | null, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const text = reader(formData);
  const date = text("event_date");
  const opponent = text("title");
  const competition = text("competition");
  const url = text("scoredit_url");
  const scores = [text("score_us"), text("score_them")];

  if (!isDate(date)) return { message: "날짜를 골라 주세요." };
  if (date > todayInKorea())
    return { message: "아직 치르지 않은 날짜입니다. 날짜를 확인해 주세요." };
  if (!opponent || opponent.length > 50) return { message: "상대팀을 50자 안으로 적어 주세요." };
  if (!scores.every((score) => /^\d{1,2}$/.test(score))) {
    return { message: "점수를 0부터 99 사이의 숫자로 적어 주세요." };
  }
  if (competition.length > 50) return { message: "대회 이름을 50자 안으로 적어 주세요." };
  if (url && (!url.startsWith("https://") || !URL.canParse(url) || url.length > 500)) {
    return { message: "스코딧 기록 주소는 https://로 시작하는 주소를 그대로 붙여넣어 주세요." };
  }

  const row = {
    title: opponent,
    event_date: date,
    competition,
    score_us: Number(scores[0]),
    score_them: Number(scores[1]),
    scoredit_url: url || null,
  };
  const table = supabase.from("events");
  const { data, error } = await (
    id === null ? table.insert({ kind: "경기", ...row }) : table.update(row).eq("id", id)
  )
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("[경기 결과 저장] DB 오류", id, error.code, error.message);
    return { message: TRY_AGAIN };
  }
  if (!data) return { message: GONE };
  refreshSite();
  return null;
}

/** 점수와 스코딧 주소만 비운다. 경기는 일정에 남고 "결과를 기다리는 경기"로 돌아간다. */
export async function clearResult(id: number): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("events")
    .update({ score_us: null, score_them: null, scoredit_url: null })
    .eq("id", id);
  if (error) {
    console.error("[경기 결과 삭제] DB 오류", id, error.code, error.message);
    return { message: "지우지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  refreshSite();
  return null;
}
