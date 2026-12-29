import type { SupabaseClient } from "@supabase/supabase-js";
import type { GalleryCategory, GalleryPost } from "./content/types";
import { photoUrl } from "./photos";
import { createPublicClient, isSupabaseConfigured } from "./supabase";

/**
 * 갤러리를 읽는 곳. 올리고 고치고 지우는 것은 app/admin/(protected)/gallery/actions.ts가 한다.
 *
 * 자료가 화면에 나오기까지
 *   gallery_posts 표 → readGallery() → 관리자 갤러리(그대로)
 *                                    → getGallery() → lib/content/index.ts → 갤러리
 */

type GalleryRow = {
  id: number;
  category: GalleryCategory;
  title: string;
  body: string;
  taken_on: string;
  /** photos 버킷 안의 위치. 보여 줄 순서대로 들어 있고 첫 번째가 대표 사진이다. */
  photo_paths: string[];
};

/**
 * 최근 날짜의 게시물부터 읽는다. 날짜가 같으면 나중에 올린 것이 앞이다.
 * Supabase가 한 번에 1,000줄까지만 주므로, 그보다 많아지면 가장 오래된 게시물부터 화면에서 빠진다.
 */
export const readGallery = (supabase: SupabaseClient) =>
  supabase
    .from("gallery_posts")
    .select("id, category, title, body, taken_on, photo_paths")
    .order("taken_on", { ascending: false })
    .order("id", { ascending: false })
    .returns<GalleryRow[]>();

export const toGalleryPost = (row: GalleryRow): GalleryPost => ({
  id: row.id,
  category: row.category,
  title: row.title,
  body: row.body,
  date: row.taken_on,
  photos: row.photo_paths.map((path) => ({ path, src: photoUrl(path) })),
});

/** 오류가 나면 던진다. 이미 만들어 둔 화면이 있으면 Next.js가 그것을 계속 보여 준다. */
export async function getGallery(): Promise<GalleryPost[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await readGallery(createPublicClient());
  if (error) {
    // PGRST205: 표가 없다. 마이그레이션을 실행하기 전에도 배포할 수 있게 게시물이 없는 것으로 본다.
    if (error.code === "PGRST205") {
      console.error("[갤러리 읽기] gallery_posts 표가 없습니다. supabase/migrations를 실행하세요.");
      return [];
    }
    throw new Error(`갤러리 조회 실패: ${error.code} ${error.message}`);
  }
  return data.map(toGalleryPost);
}
