import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { todayInKorea } from "@/lib/dates";
import { readGallery, toGalleryPhoto } from "@/lib/gallery";
import { readPhotoUsage } from "@/lib/photos";
import { GalleryManager } from "./gallery-manager";

export const metadata: Metadata = { title: "갤러리" };

export default async function AdminGalleryPage() {
  const { supabase } = await requireAdmin();
  const [{ data, error }, usage] = await Promise.all([
    readGallery(supabase),
    readPhotoUsage(supabase),
  ]);
  // PGRST205가 나오면 gallery_photos 표가 없는 것이다. supabase/migrations의 gallery 파일을 실행한다.
  if (error) throw new Error(`관리자 갤러리 조회 실패: ${error.code} ${error.message}`);
  return <GalleryManager photos={data.map(toGalleryPhoto)} usage={usage} today={todayInKorea()} />;
}
