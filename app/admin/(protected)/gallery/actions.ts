"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { GALLERY_CATEGORIES, type GalleryCategory } from "@/lib/content/types";
import { isDate, todayInKorea } from "@/lib/dates";
import { readPhotoUsage, removePhotos, STOP_BYTES, uploadPhoto } from "@/lib/photos";
import type { FormState } from "../../actions";

/**
 * 갤러리 사진을 올리고 지우는 서버 함수.
 *
 * 사진은 한 번에 한 장만 받는다. Vercel이 받는 요청 크기가 4.5MB까지라서 여러 장을 묶으면 넘치고,
 * 중간에 한 장이 실패해도 나머지는 올라가게 하기 위해서다. 여러 장을 차례로 보내는 일은 화면이 한다.
 *
 * 성공하면 null, 실패하면 화면에 보여 줄 안내 문장을 돌려준다.
 * 오류 찾기: 자세한 원인은 Vercel의 Logs에 "[갤러리 …]"나 "[사진 …]"으로 시작하는 줄로 남는다.
 */

const refreshGallery = () => {
  revalidatePath("/activity/gallery");
  revalidatePath("/admin/gallery");
};

/** 사진 한 장을 올린다. 순서: 값 확인 → 남은 용량 확인 → 사진 올리기 → 표에 저장 */
export async function addGalleryPhoto(formData: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const category = text("category") as GalleryCategory;
  const title = text("title");
  const takenOn = text("taken_on");
  const file = formData.get("photo");

  if (!GALLERY_CATEGORIES.includes(category)) return { message: "분류를 골라 주세요." };
  if (title.length > 50) return { message: "제목을 50자 안으로 적어 주세요." };
  if (!isDate(takenOn) || takenOn > todayInKorea()) {
    return { message: "촬영 날짜를 오늘이나 그 전으로 골라 주세요." };
  }
  if (!(file instanceof File) || file.size === 0) return { message: "사진을 골라 주세요." };

  const usage = await readPhotoUsage(supabase);
  if (usage === null) return { message: "남은 저장 공간을 확인하지 못해 올리지 않았습니다." };
  if (usage + file.size > STOP_BYTES) {
    return { message: "무료 저장 공간이 거의 찼습니다. 오래된 사진을 지운 뒤 올려 주세요." };
  }

  const path = await uploadPhoto(supabase, "gallery", file);
  if (!path) return { message: "사진을 올리지 못했습니다. 잠시 후 다시 시도해 주세요." };

  const { error } = await supabase
    .from("gallery_photos")
    .insert({ category, title, taken_on: takenOn, photo_path: path });
  if (error) {
    console.error("[갤러리 저장] DB 오류", error.code, error.message);
    // 표에 없는 사진은 화면에서 지울 수 없으므로 방금 올린 파일을 되돌린다.
    await removePhotos(supabase, [path]);
    return { message: "사진을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  refreshGallery();
  return null;
}

/** 고른 사진을 모두 지운다. 되돌릴 수 없어 화면에서 먼저 확인을 받는다. */
export async function deleteGalleryPhotos(ids: number[]): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("gallery_photos")
    .delete()
    .in("id", ids)
    .select("photo_path")
    .returns<{ photo_path: string }[]>();
  if (error) {
    console.error("[갤러리 삭제] DB 오류", error.code, error.message);
    return { message: "지우지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  await removePhotos(
    supabase,
    data.map((row) => row.photo_path),
  );
  refreshGallery();
  return null;
}
