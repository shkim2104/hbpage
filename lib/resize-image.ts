/**
 * 고른 사진을 올리기 전에 브라우저에서 줄인다. 화면(클라이언트)에서만 쓸 수 있다.
 *
 * 왜 줄이나
 *   - 휴대폰 사진은 한 장에 5~10MB라서 무료 저장 공간(1GB)이 금방 차고, 서버가 받는 크기도 넘는다.
 *   - 새로 그린 JPG에는 촬영 위치 같은 숨은 정보(EXIF)가 남지 않는다.
 *
 * 알고리즘
 *   1. 사진을 읽는다. 휴대폰을 돌려 찍은 방향도 이때 바로잡힌다.
 *   2. 긴 변이 maxEdge보다 길면 비율을 지키며 줄인다. 작은 사진은 키우지 않는다.
 *   3. 흰 바탕에 그린다. JPG에는 투명이 없어 PNG의 투명한 곳이 검게 나오는 것을 막는다.
 *   4. 화질을 낮춰 가며 MAX_BYTES 이하가 되는 첫 결과를 쓴다.
 *
 * 실패하면 사용자에게 그대로 보여 줄 수 있는 문장을 담아 Error를 던진다.
 */
const DEFAULT_MAX_EDGE = 2000;
/** 서버의 한도(lib/photos.ts의 MAX_PHOTO_BYTES)보다 작아야 한다. */
const MAX_BYTES = 2 * 1024 * 1024;
const QUALITIES = [0.85, 0.7, 0.5];

export async function resizeImage(file: File, maxEdge = DEFAULT_MAX_EDGE): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    // 아이폰의 HEIC처럼 브라우저가 읽지 못하는 형식이거나 파일이 깨졌다.
    throw new Error("이 파일은 열 수 없습니다. JPG 또는 PNG 사진을 골라 주세요.");
  }

  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("이 브라우저에서는 사진을 줄일 수 없습니다.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of QUALITIES) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= MAX_BYTES) {
      return new File([blob], "photo.jpg", { type: "image/jpeg" });
    }
  }
  throw new Error("사진이 너무 큽니다. 더 작은 사진을 골라 주세요.");
}
