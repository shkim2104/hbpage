import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./supabase";

/**
 * 사진 보관함(Supabase Storage의 photos 버킷)을 다루는 서버용 함수 모음.
 * 공지, 선수단, 갤러리가 쓴다. 쓰는 곳이 늘면 PhotoFolder에 폴더 이름을 더한다.
 *
 * 권한은 버킷의 RLS가 확인한다. 임원진으로 로그인한 supabase 클라이언트를 넘겨야 한다.
 */
const BUCKET = "photos";
/** 버킷의 file_size_limit과 같은 값. 브라우저는 이보다 작게 줄여서 보낸다(lib/resize-image.ts). */
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

/**
 * 갤러리 사진을 더 받지 않는 기준. Supabase 무료 저장 공간은 1GB이고, 넘기면 서비스가 멈출 수 있다.
 * 남긴 124MB는 공지와 선수 사진이 쓴다. 유료로 바꾸면 이 값을 올린다.
 */
export const STOP_BYTES = 900 * 1024 * 1024;

type PhotoFolder = "notices" | "players" | "gallery";

/** DB에 저장된 위치를 화면에서 쓸 주소로 바꾼다. */
export const photoUrl = (path: string) =>
  `${supabaseUrl}/storage/v1/object/public/${BUCKET}/${path}`;

/**
 * 사진을 올리고 DB에 저장할 위치를 돌려준다. 받을 수 없는 파일이거나 올리지 못했으면 null.
 * 이름을 매번 새로 지으므로 기존 사진을 덮어쓰지 않고, 바꾼 사진이 예전 것으로 보이는 일도 없다.
 */
export async function uploadPhoto(
  supabase: SupabaseClient,
  folder: PhotoFolder,
  file: File,
): Promise<string | null> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  // 이름과 형식은 보내는 쪽이 꾸밀 수 있으므로 JPG 파일의 첫 세 바이트(FF D8 FF)를 직접 확인한다.
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isJpeg || bytes.length > MAX_PHOTO_BYTES) {
    console.error("[사진 올리기] 받을 수 없는 파일", { isJpeg, size: bytes.length });
    return null;
  }

  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) {
    console.error("[사진 올리기] Storage 오류", error.message);
    return null;
  }
  return path;
}

/**
 * 더 쓰지 않는 사진을 지운다. 실패해도 글은 이미 바르게 저장된 뒤이므로 멈추지 않고 기록만 남긴다.
 * 이때 남은 파일은 Supabase의 Storage > photos에서 직접 지울 수 있다.
 */
export async function removePhotos(supabase: SupabaseClient, paths: string[]) {
  if (paths.length === 0) return;
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) console.error("[사진 지우기] Storage 오류", paths, error.message);
}

/** 사진이 없을 수도 있는 글이나 선수의 사진 한 장을 지운다. */
export const removePhoto = (supabase: SupabaseClient, path: string | null) =>
  removePhotos(supabase, path ? [path] : []);

/** 보관함이 쓰는 바이트. 확인하지 못했으면 null. DB의 photo_usage()가 파일 크기를 모두 더한다. */
export async function readPhotoUsage(supabase: SupabaseClient): Promise<number | null> {
  const { data, error } = await supabase.rpc("photo_usage");
  if (error) {
    console.error("[사진 용량] DB 오류", error.code, error.message);
    return null;
  }
  return Number(data);
}
