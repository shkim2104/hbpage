"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { cropFromRow, cropToRow, DEFAULT_CROP, parseCrop } from "@/lib/banner-crop";
import { NOTICE_CATEGORIES, type NoticeCategory } from "@/lib/content/types";
import type { NoticeRow } from "@/lib/notices";
import { removePhoto, uploadPhoto } from "@/lib/photos";
import type { FormState } from "../../actions";

/**
 * 공지와 배너를 저장하는 서버 함수 모음. 관리자 화면의 단추와 스위치가 부른다.
 *
 * 모든 함수가 같은 순서를 따른다.
 *   1. requireAdmin()으로 임원진인지 확인한다. 아니면 로그인 화면으로 간다.
 *   2. 받은 값을 확인하고 DB에 저장한다. DB의 RLS가 권한을 한 번 더 확인한다.
 *   3. refreshSite()로 방문자 화면을 새로 만든다.
 *
 * 오류 찾기: 사용자에게는 짧은 안내만 보이고, 자세한 원인은 Vercel의 Logs에 "[공지 …]"로 시작하는 줄로 남는다.
 */

const TRY_AGAIN = "저장하지 못했습니다. 잠시 후 다시 시도해 주세요.";

/** 상단 메뉴와 메인 배너도 공지를 쓰므로 사이트 전체를 새로 만들게 한다. */
const refreshSite = () => revalidatePath("/", "layout");

/** 실제로 있는 날짜인지. new Date는 2월 30일을 3월로 넘기므로 되돌려 비교한다. */
function isDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** 입력칸의 값을 DB에 넣을 모양으로 바꾼다. 잘못된 값이 있으면 보여 줄 안내 문장을 돌려준다. */
function readForm(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const isOn = (name: string) => formData.get(name) === "on";

  const category = text("category") as NoticeCategory;
  const title = text("title");
  const body = text("body");
  const noticeDate = text("notice_date");
  const bannerText = text("banner_text");
  const bannerUntil = text("banner_until");

  // 길이 제한은 DB의 check 조건과 같은 값이다. 여기서 먼저 걸러야 어디가 틀렸는지 알려 줄 수 있다.
  if (!NOTICE_CATEGORIES.includes(category)) return "분류를 골라 주세요.";
  if (!title || title.length > 100) return "제목을 100자 안으로 적어 주세요.";
  if (body.length > 20000) return "내용이 너무 깁니다. 20,000자 안으로 줄여 주세요.";
  if (!isDate(noticeDate)) return "올리는 날짜를 골라 주세요.";
  if (bannerText.length > 60) return "배너에 보일 글을 60자 안으로 적어 주세요.";
  if (bannerUntil && !isDate(bannerUntil)) return "배너를 내리는 날을 다시 골라 주세요.";

  return {
    category,
    title,
    body,
    notice_date: noticeDate,
    is_published: text("intent") === "publish",
    is_pinned: isOn("is_pinned"),
    show_apply: isOn("show_apply"),
    in_banner: isOn("in_banner"),
    banner_text: bannerText,
    banner_until: bannerUntil || null,
  };
}

/**
 * 공지를 새로 만들거나(id가 null) 고친다. 성공하면 공지 목록으로 간다.
 *
 * 사진과 글은 서로 다른 곳(Storage와 DB)에 저장되어 한꺼번에 되돌릴 수 없다. 그래서 이 순서를 지킨다.
 *   새 사진 올리기 → 글 저장 → 예전 사진 지우기
 * 중간에 실패해도 글이 없는 사진을 가리키지 않는다. 글 저장에 실패하면 방금 올린 사진을 다시 지운다.
 */
export async function saveNotice(
  id: number | null,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const values = readForm(formData);
  if (typeof values === "string") return { message: values };
  const crop = parseCrop(String(formData.get("banner_crop") ?? ""));
  if (!crop) return { message: "배너 사진의 크기와 위치를 다시 맞춰 주세요." };

  // 지금 저장되어 있는 글. 지울 사진의 위치는 브라우저가 보낸 값이 아니라 DB에서 읽는다.
  let current: NoticeRow | null = null;
  if (id !== null) {
    const { data, error } = await supabase
      .from("notices")
      .select("*")
      .eq("id", id)
      .maybeSingle<NoticeRow>();
    if (error) {
      console.error("[공지 저장] 기존 글 조회 실패", id, error.code, error.message);
      return { message: TRY_AGAIN };
    }
    if (!data) return { message: "이미 지워진 공지입니다. 목록을 새로고침해 주세요." };
    current = data;
  }

  // photo: 새로 고른 사진, remove_photo: 기존 사진을 뺐는지. 둘 다 없으면 사진을 그대로 둔다.
  const file = formData.get("photo");
  const newFile = file instanceof File && file.size > 0 ? file : null;
  let uploadedPath: string | null = null;
  if (newFile) {
    uploadedPath = await uploadPhoto(supabase, "notices", newFile);
    if (!uploadedPath) return { message: "사진을 올리지 못했습니다. 다시 골라 주세요." };
  }
  const oldPath = current?.photo_path ?? null;
  const photoPath = uploadedPath ?? (formData.get("remove_photo") === "1" ? null : oldPath);

  // 사진 위치는 바뀌었을 때만 보낸다. 그 칸을 더하기 전의 DB에도 나머지는 저장할 수 있다.
  // 사진이 없는 글은 기본값으로 되돌려, 나중에 넣는 사진이 예전 위치를 물려받지 않게 한다.
  const cropRow = cropToRow(photoPath ? crop : DEFAULT_CROP);
  const cropChanged =
    JSON.stringify(cropRow) !== JSON.stringify(cropToRow(cropFromRow(current ?? {})));

  const row = {
    ...values,
    ...(cropChanged && cropRow),
    photo_path: photoPath,
    // 배너에 새로 올리는 글은 0번, 곧 맨 앞에 둔다. 이미 배너에 있던 글은 정해 둔 순서를 지킨다.
    ...(values.in_banner && !current?.in_banner && { banner_position: 0 }),
  };
  const table = supabase.from("notices");
  const { error } = await (id === null ? table.insert(row) : table.update(row).eq("id", id))
    .select("id")
    .single();
  if (error) {
    console.error("[공지 저장] DB 오류", id, error.code, error.message);
    await removePhoto(supabase, uploadedPath);
    // 없는 칸에 저장하려 했다. 20261229000000_banner_crop.sql을 아직 실행하지 않은 것이다.
    if (error.code === "PGRST204" || error.code === "42703") {
      return {
        message:
          "배너 사진의 크기와 위치를 저장할 칸이 DB에 아직 없습니다. '처음 크기와 위치로'를 누르면 나머지는 저장할 수 있습니다.",
      };
    }
    return { message: TRY_AGAIN };
  }

  if (oldPath !== photoPath) await removePhoto(supabase, oldPath);
  refreshSite();
  redirect("/admin/notices");
}

/** 목록의 스위치 하나를 켜거나 끈다. 성공하면 null, 실패하면 안내 문장을 돌려준다. */
export async function setNoticeSwitch(
  id: number,
  name: "in_banner" | "is_pinned",
  checked: boolean,
): Promise<FormState> {
  const { supabase } = await requireAdmin();
  // 브라우저가 다른 칸 이름을 보내도 두 칸 말고는 바꿀 수 없게 나눠 적는다.
  const change =
    name === "in_banner"
      ? { in_banner: checked === true, banner_position: 0 }
      : { is_pinned: checked === true };
  const { error } = await supabase
    .from("notices")
    .update(change)
    .eq("id", id)
    .select("id")
    .single();
  if (error) {
    console.error("[공지 스위치] DB 오류", id, name, error.code, error.message);
    return { message: TRY_AGAIN };
  }
  refreshSite();
  return null;
}

/** 배너 순서를 저장한다. ids는 앞에 나올 것부터 늘어놓은 공지 번호다. */
export async function setBannerOrder(ids: number[]): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("set_banner_order", { p_ids: ids });
  if (error) {
    console.error("[공지 배너 순서] DB 오류", error.code, error.message);
    return { message: TRY_AGAIN };
  }
  refreshSite();
  return null;
}

/** 공지와 그 사진을 지운다. 되돌릴 수 없어 화면에서 먼저 확인을 받는다. */
export async function deleteNotice(id: number): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("notices")
    .delete()
    .eq("id", id)
    .select("photo_path")
    .maybeSingle<Pick<NoticeRow, "photo_path">>();
  if (error) {
    console.error("[공지 삭제] DB 오류", id, error.code, error.message);
    return { message: "지우지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  // data가 null이면 다른 관리자가 먼저 지운 것이다. 목록만 새로 보여 주면 된다.
  await removePhoto(supabase, data?.photo_path ?? null);
  refreshSite();
  return null;
}
