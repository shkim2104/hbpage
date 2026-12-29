"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { GALLERY_CATEGORIES, MAX_POST_PHOTOS, type GalleryCategory } from "@/lib/content/types";
import { isDate, todayInKorea } from "@/lib/dates";
import { readPhotoUsage, removePhotos, STOP_BYTES, uploadPhoto } from "@/lib/photos";
import type { FormState } from "../../actions";

/**
 * 갤러리 게시물을 올리고 고치고 지우는 서버 함수.
 *
 * 저장은 두 단계다. 순서는 화면(post-editor.tsx)이 이끈다.
 *   1. uploadGalleryPhoto: 새 사진을 한 장씩 보관함에 올리고 위치를 돌려준다.
 *      Vercel이 받는 요청 크기가 4.5MB까지라서 스무 장을 한 번에 보낼 수 없다.
 *   2. saveGalleryPost: 사진 위치들과 글을 gallery_posts 표에 한 번에 저장한다. 이때 비로소 공개된다.
 *
 * 1까지만 하고 그만두면 표에 없는 사진 파일이 남는다. 화면에서 빼거나 취소하면 discardGalleryPhotos가 지우고,
 * 올리는 도중에 창을 닫은 경우만 남는다. 그 파일은 Supabase의 Storage > photos에서 직접 지울 수 있다.
 *
 * 오류 찾기: 자세한 원인은 Vercel의 Logs에 "[갤러리 …]"나 "[사진 …]"으로 시작하는 줄로 남는다.
 */

/** uploadPhoto가 짓는 이름의 모양. 갤러리 사진이 아닌 파일을 적거나 지우지 못하게 확인한다. */
const GALLERY_PATH = /^gallery\/[0-9a-f-]{36}\.jpg$/;

const refreshGallery = () => {
  revalidatePath("/activity/gallery");
  revalidatePath("/admin/gallery");
};

/**
 * 건넨 사진 가운데 이미 게시물에 들어 있는 것. exceptId의 게시물은 빼고 본다. 조회에 실패하면 null.
 * 한 사진을 두 게시물이 함께 쓰면, 한쪽을 지울 때 다른 쪽 사진까지 사라지므로 미리 막는 데 쓴다.
 */
async function pathsInUse(supabase: SupabaseClient, paths: string[], exceptId: number | null) {
  const { data, error } = await supabase
    .from("gallery_posts")
    .select("id, photo_paths")
    .overlaps("photo_paths", paths)
    .returns<{ id: number; photo_paths: string[] }[]>();
  if (error) {
    console.error("[갤러리 사진 확인] DB 오류", error.code, error.message);
    return null;
  }
  const used = new Set(data.filter(({ id }) => id !== exceptId).flatMap((row) => row.photo_paths));
  return paths.filter((path) => used.has(path));
}

/** 사진 한 장을 올린다. 성공하면 위치(path), 실패하면 안내 문장(message)을 돌려준다. */
export async function uploadGalleryPhoto(
  formData: FormData,
): Promise<{ path: string } | { message: string }> {
  const { supabase } = await requireAdmin();
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { message: "사진을 골라 주세요." };

  const usage = await readPhotoUsage(supabase);
  if (usage === null) return { message: "남은 저장 공간을 확인하지 못해 올리지 않았습니다." };
  if (usage + file.size > STOP_BYTES) {
    return { message: "무료 저장 공간이 거의 찼습니다. 오래된 게시물을 지운 뒤 올려 주세요." };
  }

  const path = await uploadPhoto(supabase, "gallery", file);
  return path ? { path } : { message: "사진을 올리지 못했습니다. 잠시 후 다시 시도해 주세요." };
}

/**
 * 게시물을 저장한다. id가 있으면 수정, 없으면 새 게시물이다. 성공하면 null, 실패하면 안내 문장을 돌려준다.
 * 순서: 값 확인 → 사진이 다른 게시물의 것이 아닌지 확인 → 표에 저장 → 수정하며 뺀 사진 파일 지우기
 */
export async function saveGalleryPost(formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  // 브라우저는 폼의 줄바꿈을 두 글자(\r\n)로 보낸다. 글자 수가 화면과 같게 한 글자로 되돌린다.
  const text = (name: string) =>
    String(formData.get(name) ?? "")
      .replaceAll("\r\n", "\n")
      .trim();
  const id = Number(text("id")) || null;
  const category = text("category") as GalleryCategory;
  const title = text("title");
  const body = text("body");
  const takenOn = text("taken_on");
  const paths = formData.getAll("path").map(String);

  if (!GALLERY_CATEGORIES.includes(category)) return { message: "분류를 골라 주세요." };
  if (title.length > 50) return { message: "제목을 50자 안으로 적어 주세요." };
  if (body.length > 1000) return { message: "내용을 1,000자 안으로 적어 주세요." };
  if (!isDate(takenOn) || takenOn > todayInKorea()) {
    return { message: "촬영 날짜를 오늘이나 그 전으로 골라 주세요." };
  }
  if (paths.length === 0) return { message: "사진을 한 장 이상 골라 주세요." };
  if (paths.length > MAX_POST_PHOTOS) {
    return { message: `사진은 ${MAX_POST_PHOTOS}장까지 넣을 수 있습니다.` };
  }
  if (new Set(paths).size !== paths.length || !paths.every((path) => GALLERY_PATH.test(path))) {
    return { message: "사진 정보가 올바르지 않습니다. 새로고침한 뒤 다시 시도해 주세요." };
  }

  const failed = { message: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  const used = await pathsInUse(supabase, paths, id);
  if (used === null) return failed;
  // 저장은 됐는데 인터넷이 끊겨 답을 못 받고 다시 누른 경우다.
  if (used.length > 0) return { message: "이미 저장된 사진입니다. 새로고침해서 확인해 주세요." };

  const values = { category, title, body, taken_on: takenOn, photo_paths: paths };
  if (id === null) {
    const { error } = await supabase.from("gallery_posts").insert(values);
    if (error) {
      console.error("[갤러리 저장] DB 오류", error.code, error.message);
      return failed;
    }
  } else {
    // 뺀 사진을 알아내려면 고치기 전의 목록이 필요하다.
    const before = await supabase
      .from("gallery_posts")
      .select("photo_paths")
      .eq("id", id)
      .maybeSingle<{ photo_paths: string[] }>();
    if (before.error) {
      console.error("[갤러리 수정] 조회 오류", before.error.code, before.error.message);
      return failed;
    }
    const { data, error } = await supabase
      .from("gallery_posts")
      .update(values)
      .eq("id", id)
      .select("id");
    if (error) {
      console.error("[갤러리 수정] DB 오류", error.code, error.message);
      return failed;
    }
    if (data.length === 0) return { message: "이미 지워진 게시물입니다. 새로고침해 주세요." };
    // 저장이 끝난 뒤에 지운다. 먼저 지우면 저장에 실패했을 때 게시물의 사진이 깨진다.
    await removePhotos(
      supabase,
      (before.data?.photo_paths ?? []).filter((path) => !paths.includes(path)),
    );
  }
  refreshGallery();
  return null;
}

/** 올렸지만 저장하지 않기로 한 사진을 지운다. 게시물에 들어 있는 사진은 건드리지 않는다. */
export async function discardGalleryPhotos(paths: string[]) {
  const { supabase } = await requireAdmin();
  const targets = paths.filter((path) => GALLERY_PATH.test(path));
  if (targets.length === 0) return;
  const used = await pathsInUse(supabase, targets, null);
  // 쓰이는지 확인하지 못했으면 지우지 않는다. 파일이 남는 편이 사진을 잃는 것보다 낫다.
  if (used) {
    await removePhotos(
      supabase,
      targets.filter((path) => !used.includes(path)),
    );
  }
}

/** 고른 게시물과 그 사진을 모두 지운다. 되돌릴 수 없어 화면에서 먼저 확인을 받는다. */
export async function deleteGalleryPosts(ids: number[]): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("gallery_posts")
    .delete()
    .in("id", ids)
    .select("photo_paths")
    .returns<{ photo_paths: string[] }[]>();
  if (error) {
    console.error("[갤러리 삭제] DB 오류", error.code, error.message);
    return { message: "지우지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  await removePhotos(
    supabase,
    data.flatMap((row) => row.photo_paths),
  );
  refreshGallery();
  return null;
}
