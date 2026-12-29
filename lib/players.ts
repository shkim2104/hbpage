import type { Player } from "./content/types";
import { photoUrl } from "./photos";
import { comparePlayers, PLAYER_COLUMNS, PLAYER_PHOTO_POSITION, type PlayerRow } from "./player";
import { createPublicClient, isSupabaseConfigured } from "./supabase";

/**
 * 방문자 화면이 선수를 읽는 곳. 저장은 app/admin/(protected)/players/actions.ts가 한다.
 *
 * 자료가 화면에 나오기까지
 *   players 표 → getPlayers() → lib/content/index.ts → 선수 소개
 *
 * 로그인하지 않은 상태로 읽으므로 숨긴 선수는 DB의 RLS가 걸러 준다.
 * 오류가 나면 던진다. 이미 만들어 둔 화면이 있으면 Next.js가 그것을 계속 보여 준다.
 */
export async function getPlayers(): Promise<Player[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await createPublicClient()
    .from("players")
    .select(PLAYER_COLUMNS)
    .returns<PlayerRow[]>();
  if (error) {
    // PGRST205: 표가 없다. 마이그레이션을 실행하기 전에도 배포할 수 있게 선수가 없는 것으로 본다.
    if (error.code === "PGRST205") {
      console.error("[선수 읽기] players 표가 없습니다. supabase/migrations를 실행하세요.");
      return [];
    }
    throw new Error(`선수 조회 실패: ${error.code} ${error.message}`);
  }
  return data.sort(comparePlayers).map((row) => ({
    id: row.id,
    name: row.name,
    number: row.number,
    position: row.position,
    major: row.major,
    admissionYear: row.admission_year && `${row.admission_year}학번`,
    // 이름이 바로 아래에 있어 사진 설명은 비운다. 화면 낭독기가 이름을 두 번 읽지 않는다.
    photo: row.photo_path
      ? { src: photoUrl(row.photo_path), alt: "", position: PLAYER_PHOTO_POSITION }
      : null,
  }));
}
