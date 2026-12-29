import { POSITIONS, type Position } from "./content/types";

/**
 * 선수 한 줄의 모양과 순서. 방문자 화면(lib/players.ts)과 관리자 화면이 함께 쓴다.
 * 브라우저에서도 쓰므로 DB를 읽는 코드는 여기에 넣지 않는다.
 */

/** players 표의 한 줄. 칸을 바꾸면 supabase/migrations와 여기를 함께 고친다. */
export type PlayerRow = {
  id: number;
  name: string;
  number: string;
  position: Position;
  major: string;
  /** 입학 연도의 끝 두 자리. 화면에는 "학번"을 붙여 쓴다. */
  admission_year: string;
  photo_path: string | null;
  is_visible: boolean;
};

export const PLAYER_COLUMNS =
  "id, name, number, position, major, admission_year, photo_path, is_visible";

/** 세로로 긴 사진은 칸에 맞춰 위아래가 잘린다. 얼굴이 잘리지 않게 위쪽을 더 남긴다. */
export const PLAYER_PHOTO_POSITION = "50% 20%";

/**
 * 선수를 늘어놓는 순서: 투수, 포수, 내야수, 외야수 → 등번호가 작은 순 → 이름 순.
 * 등번호가 없는 선수는 자기 포지션의 맨 뒤에 온다.
 */
export function comparePlayers(a: PlayerRow, b: PlayerRow) {
  const order = (row: PlayerRow) => (row.number === "" ? 1000 : Number(row.number));
  return (
    POSITIONS.indexOf(a.position) - POSITIONS.indexOf(b.position) ||
    order(a) - order(b) ||
    a.name.localeCompare(b.name, "ko")
  );
}
