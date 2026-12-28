import type { Banner } from "./content/types";

/**
 * 배너 사진의 크기와 위치를 다루는 규칙. 서버와 브라우저가 함께 쓴다.
 *
 * 값이 움직이는 순서
 *   공지 쓰기 화면(banner-crop-editor.tsx)에서 맞춤 → actions.ts가 확인하고 notices 표에 저장
 *   → lib/notices.ts가 읽음 → bannerImageStyle()로 메인 배너에 적용
 * 미리보기와 메인 배너가 같은 bannerImageStyle()을 쓰므로 둘이 다르게 보이면 여기와 CSS를 본다.
 *
 * 알고리즘
 *   1. 사진을 배너가 빈틈없이 덮이는 가장 작은 크기로 맞춘다(CSS object-fit: cover).
 *   2. 넘치는 만큼에서 x%, y% 자리를 보여 준다(object-position).
 *   3. 같은 x%, y% 점을 붙잡고 zoom만큼 키운다(transform-origin, scale).
 *   그래서 zoom과 관계없이 0%는 항상 사진의 왼쪽/위 끝, 100%는 오른쪽/아래 끝이 된다.
 */
export type Crop = { x: number; y: number; zoom: number };
/** PC와 휴대폰은 배너의 가로세로 비율이 달라 따로 맞춘다. */
export type BannerCrop = { pc: Crop; mobile: Crop };

/** 크기의 범위(%). 더 키우면 사진이 흐려진다. DB의 check 조건과 같은 값이다. */
export const MIN_ZOOM = 100;
export const MAX_ZOOM = 200;

const CENTER: Crop = { x: 50, y: 50, zoom: MIN_ZOOM };
export const DEFAULT_CROP: BannerCrop = { pc: CENTER, mobile: CENTER };

/** notices 표에서 이 값을 담는 칸 */
export type CropRow = {
  banner_pc_x: number;
  banner_pc_y: number;
  banner_pc_zoom: number;
  banner_mobile_x: number;
  banner_mobile_y: number;
  banner_mobile_zoom: number;
};
export const CROP_COLUMNS =
  "banner_pc_x, banner_pc_y, banner_pc_zoom, banner_mobile_x, banner_mobile_y, banner_mobile_zoom";

/** 칸이 없거나 비어 있으면 가운데, 100%로 본다. */
export const cropFromRow = (row: Partial<CropRow>): BannerCrop => ({
  pc: {
    x: row.banner_pc_x ?? CENTER.x,
    y: row.banner_pc_y ?? CENTER.y,
    zoom: row.banner_pc_zoom ?? CENTER.zoom,
  },
  mobile: {
    x: row.banner_mobile_x ?? CENTER.x,
    y: row.banner_mobile_y ?? CENTER.y,
    zoom: row.banner_mobile_zoom ?? CENTER.zoom,
  },
});

export const cropToRow = ({ pc, mobile }: BannerCrop): CropRow => ({
  banner_pc_x: pc.x,
  banner_pc_y: pc.y,
  banner_pc_zoom: pc.zoom,
  banner_mobile_x: mobile.x,
  banner_mobile_y: mobile.y,
  banner_mobile_zoom: mobile.zoom,
});

/** 브라우저가 보낸 글자(JSON)를 확인해서 읽는다. 숫자가 아니거나 범위를 벗어나면 null */
export function parseCrop(json: string): BannerCrop | null {
  const read = (value: unknown): Crop | null => {
    const { x, y, zoom } = (value ?? {}) as Partial<Record<keyof Crop, unknown>>;
    const inRange = (n: unknown, min: number, max: number): n is number =>
      Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
    return inRange(x, 0, 100) && inRange(y, 0, 100) && inRange(zoom, MIN_ZOOM, MAX_ZOOM)
      ? { x, y, zoom }
      : null;
  };
  try {
    const data = JSON.parse(json) as Partial<Record<keyof BannerCrop, unknown>> | null;
    const pc = read(data?.pc);
    const mobile = read(data?.mobile);
    return pc && mobile ? { pc, mobile } : null;
  } catch {
    return null;
  }
}

/** 올린 사진과 맞춘 값을 배너가 쓰는 모양으로 바꾼다. */
export function croppedImage(src: string, { pc, mobile }: BannerCrop): Banner["image"] {
  const position = `${pc.x}% ${pc.y}%`;
  return {
    src,
    position,
    origin: position,
    scale: pc.zoom / 100,
    mobilePosition: `${mobile.x}% ${mobile.y}%`,
    mobileScale: mobile.zoom / 100,
  };
}

/** pages.css의 .banner__image와 admin.css의 .crop-frame__image가 읽는 CSS 변수 */
export const bannerImageStyle = (image: Banner["image"]) =>
  ({
    "--position": image.position,
    "--origin": image.origin ?? "0 0",
    "--scale": image.scale ?? 1,
    "--mobile-position": image.mobilePosition,
    "--mobile-scale": image.mobileScale ?? 1,
  }) as React.CSSProperties;
