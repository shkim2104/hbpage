"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { POSITIONS, type Position } from "@/lib/content/types";
import { removePhoto, uploadPhoto } from "@/lib/photos";
import type { PlayerRow } from "@/lib/player";
import type { FormState } from "../../actions";

/**
 * 선수를 저장하고 지우는 서버 함수. /admin/players의 단추가 부른다.
 *
 * 두 함수 모두 requireAdmin()으로 임원진인지 확인하고, DB의 RLS가 권한을 한 번 더 확인한다.
 * 성공하면 null, 실패하면 화면에 보여 줄 안내 문장을 돌려준다.
 *
 * 오류 찾기: 자세한 원인은 Vercel의 Logs에 "[선수 …]"나 "[사진 …]"으로 시작하는 줄로 남는다.
 */

const TRY_AGAIN = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";

const refreshPlayers = () => {
  revalidatePath("/team/player");
  revalidatePath("/admin/players");
};

/** 입력칸의 값을 DB에 넣을 모양으로 바꾼다. 잘못된 값이 있으면 보여 줄 안내 문장을 돌려준다. */
function readForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const name = text("name");
  const number = text("number");
  const position = text("position") as Position;
  const major = text("major");
  // "24", "2024", "24학번"을 모두 받아 끝 두 자리만 남긴다.
  const year = text("admission_year").replace(/학번$/, "").trim();

  // 길이 제한은 DB의 check 조건과 같은 값이다. 여기서 먼저 걸러야 어디가 틀렸는지 알려 줄 수 있다.
  if (!name || name.length > 20) return "이름을 20자 안으로 적어 주세요.";
  if (!/^\d{0,3}$/.test(number)) return "등번호는 숫자 세 자리까지 적을 수 있습니다.";
  if (!POSITIONS.includes(position)) return "포지션을 골라 주세요.";
  if (!/^(\d{2}|\d{4})?$/.test(year)) return "학번은 24처럼 입학 연도로 적어 주세요.";
  if (major.length > 30) return "학부를 30자 안으로 적어 주세요.";

  return {
    name,
    number,
    position,
    major,
    admission_year: year.slice(-2),
    is_visible: formData.get("is_visible") === "on",
  };
}

/**
 * 선수를 새로 만들거나(id가 null) 고친다.
 *
 * 사진과 정보는 서로 다른 곳(Storage와 DB)에 저장되어 한꺼번에 되돌릴 수 없다. 그래서 이 순서를 지킨다.
 *   새 사진 올리기 → 정보 저장 → 예전 사진 지우기
 * 중간에 실패해도 선수가 없는 사진을 가리키지 않는다. 정보 저장에 실패하면 방금 올린 사진을 다시 지운다.
 */
export async function savePlayer(id: number | null, formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const values = readForm(formData);
  if (typeof values === "string") return { message: values };

  // 지울 사진의 위치는 브라우저가 보낸 값이 아니라 DB에서 읽는다.
  let oldPath: string | null = null;
  if (id !== null) {
    const { data, error } = await supabase
      .from("players")
      .select("photo_path")
      .eq("id", id)
      .maybeSingle<Pick<PlayerRow, "photo_path">>();
    if (error) {
      console.error("[선수 저장] 기존 정보 조회 실패", id, error.code, error.message);
      return { message: TRY_AGAIN };
    }
    if (!data) return { message: "이미 지워진 선수입니다. 화면을 새로고침해 주세요." };
    oldPath = data.photo_path;
  }

  // photo: 새로 고른 사진, remove_photo: 기존 사진을 뺐는지. 둘 다 없으면 사진을 그대로 둔다.
  const file = formData.get("photo");
  let uploadedPath: string | null = null;
  if (file instanceof File && file.size > 0) {
    uploadedPath = await uploadPhoto(supabase, "players", file);
    if (!uploadedPath) return { message: "사진을 올리지 못했습니다. 다시 골라 주세요." };
  }
  const photoPath = uploadedPath ?? (formData.get("remove_photo") === "1" ? null : oldPath);

  const row = { ...values, photo_path: photoPath };
  const table = supabase.from("players");
  const { error } = await (id === null ? table.insert(row) : table.update(row).eq("id", id))
    .select("id")
    .single();
  if (error) {
    console.error("[선수 저장] DB 오류", id, error.code, error.message);
    await removePhoto(supabase, uploadedPath);
    return { message: TRY_AGAIN };
  }

  if (oldPath !== photoPath) await removePhoto(supabase, oldPath);
  refreshPlayers();
  return null;
}

/** 선수와 그 사진을 지운다. 되돌릴 수 없어 화면에서 먼저 확인을 받는다. */
export async function deletePlayer(id: number): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("players")
    .delete()
    .eq("id", id)
    .select("photo_path")
    .maybeSingle<Pick<PlayerRow, "photo_path">>();
  if (error) {
    console.error("[선수 삭제] DB 오류", id, error.code, error.message);
    return { message: "지우지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  // data가 null이면 다른 관리자가 먼저 지운 것이다. 목록만 새로 보여 주면 된다.
  await removePhoto(supabase, data?.photo_path ?? null);
  refreshPlayers();
  return null;
}
