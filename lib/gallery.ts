import type { SupabaseClient } from "@supabase/supabase-js";
import type { GalleryCategory, GalleryPhoto } from "./content/types";
import { photoUrl } from "./photos";
import { createPublicClient, isSupabaseConfigured } from "./supabase";

/**
 * 갤러리를 읽는 곳. 올리고 지우는 것은 app/admin/(protected)/gallery/actions.ts가 한다.
 *
 * 자료가 화면에 나오기까지
 *   gallery_photos 표 → readGallery() → 관리자 갤러리(그대로)
 *                                     → getGallery() → lib/content/index.ts → 갤러리
 */

type GalleryRow = {
  id: number;
  category: GalleryCategory;
  title: string;
  taken_on: string;
  photo_path: string;
};

/**
 * 최근에 찍은 사진부터 읽는다. 날짜가 같으면 먼저 올린 사진이 앞이라, 고른 순서가 그대로 보인다.
 * Supabase가 한 번에 1,000줄까지만 주므로, 그보다 많아지면 가장 오래된 사진부터 화면에서 빠진다.
 */
export const readGallery = (supabase: SupabaseClient) =>
  supabase
    .from("gallery_photos")
    .select("id, category, title, taken_on, photo_path")
    .order("taken_on", { ascending: false })
    .order("id", { ascending: true })
    .returns<GalleryRow[]>();

export const toGalleryPhoto = (row: GalleryRow): GalleryPhoto => ({
  id: row.id,
  category: row.category,
  title: row.title || row.category,
  date: row.taken_on,
  // 제목이 사진 위에 함께 나와 설명은 비운다. 화면 낭독기가 같은 말을 두 번 읽지 않는다.
  photo: { src: photoUrl(row.photo_path), alt: "" },
});

/** 오류가 나면 던진다. 이미 만들어 둔 화면이 있으면 Next.js가 그것을 계속 보여 준다. */
export async function getGallery(): Promise<GalleryPhoto[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await readGallery(createPublicClient());
  if (error) {
    // PGRST205: 표가 없다. 마이그레이션을 실행하기 전에도 배포할 수 있게 사진이 없는 것으로 본다.
    if (error.code === "PGRST205") {
      console.error(
        "[갤러리 읽기] gallery_photos 표가 없습니다. supabase/migrations를 실행하세요.",
      );
      return [];
    }
    throw new Error(`갤러리 조회 실패: ${error.code} ${error.message}`);
  }
  return data.map(toGalleryPhoto);
}
