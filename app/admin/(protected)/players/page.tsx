import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { photoUrl } from "@/lib/photos";
import { comparePlayers, PLAYER_COLUMNS, type PlayerRow } from "@/lib/player";
import { PlayerEditor } from "./player-editor";

export const metadata: Metadata = { title: "선수단" };

/** 숨긴 선수까지 모두 읽는다. 방문자 화면(lib/players.ts)과 달리 열 때마다 새로 읽는다. */
export default async function AdminPlayersPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("players")
    .select(PLAYER_COLUMNS)
    .returns<PlayerRow[]>();
  // PGRST205가 나오면 players 표가 없는 것이다. supabase/migrations의 players 파일을 실행한다.
  if (error) throw new Error(`관리자 선수 조회 실패: ${error.code} ${error.message}`);
  return (
    <PlayerEditor
      players={data.sort(comparePlayers).map((row) => ({
        ...row,
        photoUrl: row.photo_path && photoUrl(row.photo_path),
      }))}
    />
  );
}
