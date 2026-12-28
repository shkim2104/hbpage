import { cache } from "react";
import { CROP_COLUMNS, cropFromRow, croppedImage, type CropRow } from "./banner-crop";
import type { Banner, BannerSlide, Notice, NoticeCategory, NoticeSummary } from "./content/types";
import { getCurrentRecruitment } from "./current-recruitment";
import { parseNoticeBody } from "./notice-body";
import { photoUrl } from "./photos";
import { formatDateTime, getPhase } from "./recruitment";
import { createPublicClient, isSupabaseConfigured } from "./supabase";

/**
 * 방문자 화면이 공지와 배너를 읽는 곳. 저장은 app/admin/(protected)/notices/actions.ts가 한다.
 *
 * 자료가 화면에 나오기까지
 *   notices 표 → 이 파일의 함수 → lib/content/index.ts → 메인, 공지사항, 공지 상세
 *
 * 화면은 미리 만들어 둔 것을 보여 주다가, 관리자가 저장하면 바로 새로 만든다(revalidatePath).
 * 배너를 내리는 날처럼 저장 없이 바뀌는 것은 app/layout.tsx의 revalidate 간격마다 반영된다.
 */

/** notices 표의 한 줄. 칸을 바꾸면 supabase/migrations와 여기를 함께 고친다. */
export type NoticeRow = {
  id: number;
  category: NoticeCategory;
  title: string;
  body: string;
  notice_date: string;
  photo_path: string | null;
  is_published: boolean;
  is_pinned: boolean;
  show_apply: boolean;
  in_banner: boolean;
  banner_text: string;
  banner_until: string | null;
  banner_position: number;
  // 배너 사진의 크기와 위치. 20261229000000_banner_crop.sql을 실행하기 전에는 없을 수 있다.
} & Partial<CropRow>;

/** 한국 시간으로 오늘("YYYY-MM-DD"). 서버 시계는 UTC라서 9시간을 더한다. */
export const todayInKorea = () =>
  new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** 지금 메인 배너에 나와야 하는 글인지. 날짜는 "YYYY-MM-DD"라서 글자 비교가 날짜 비교와 같다. */
export const isBannerLive = (row: Pick<NoticeRow, "is_published" | "in_banner" | "banner_until">) =>
  row.is_published &&
  row.in_banner &&
  (row.banner_until === null || row.banner_until >= todayInKorea());

/** 배너 순서: 관리자가 정한 순서대로, 아직 정하지 않은 새 글(0)은 맨 앞에 최근 글부터 */
export const compareBanner = (
  a: Pick<NoticeRow, "id" | "banner_position">,
  b: Pick<NoticeRow, "id" | "banner_position">,
) => a.banner_position - b.banner_position || b.id - a.id;

/** 사진을 올리지 않은 배너에 쓰는 기본 배경. 사진마다 잘 보이는 위치가 달라 함께 적는다. */
export const DEFAULT_IMAGES: Record<NoticeCategory, Banner["image"]> = {
  모집: { src: "/images/hero.jpg", position: "0 0", mobilePosition: "62% 0", scale: 1.097 },
  공지: { src: "/images/macro.jpg", position: "0 60%", mobilePosition: "60% 50%", scale: 1.18 },
  경기: { src: "/images/nightwide.jpg", position: "0 0", mobilePosition: "78% 0" },
  이벤트: { src: "/images/wide.jpg", position: "72% 0", mobilePosition: "77% 0" },
};

export const bannerImage = (
  row: Pick<NoticeRow, "category" | "photo_path"> & Partial<CropRow>,
): Banner["image"] =>
  row.photo_path
    ? croppedImage(photoUrl(row.photo_path), cropFromRow(row))
    : DEFAULT_IMAGES[row.category];

type ListRow = Omit<NoticeRow, "body" | "show_apply">;

const LIST_COLUMNS =
  "id, category, title, notice_date, photo_path, is_published, is_pinned, in_banner, banner_text, banner_until, banner_position";

/**
 * 올린 공지를 모두 읽는다. 본문은 길 수 있어 빼고 읽는다.
 * cache()로 감싸 한 화면을 만드는 동안 상단, 배너, 목록이 함께 불러도 DB에는 한 번만 묻는다.
 *
 * 오류가 나면 던진다. 이미 만들어 둔 화면이 있으면 Next.js가 그것을 계속 보여 주므로
 * DB가 잠깐 멈춰도 공지가 빈 화면으로 바뀌지 않는다.
 */
const readPublished = cache(async (): Promise<ListRow[]> => {
  if (!isSupabaseConfigured) return [];
  const read = (columns: string) =>
    createPublicClient()
      .from("notices")
      .select(columns)
      .eq("is_published", true)
      .order("notice_date", { ascending: false })
      .order("id", { ascending: false })
      .returns<ListRow[]>();

  let { data, error } = await read(`${LIST_COLUMNS}, ${CROP_COLUMNS}`);
  // 42703: 칸이 없다. 사진 위치 칸을 더하기 전이면 그 칸만 빼고 읽어 사진을 가운데로 보여 준다.
  if (error?.code === "42703") {
    console.error("[공지 읽기] 배너 사진 칸이 없습니다. supabase/migrations를 실행하세요.");
    ({ data, error } = await read(LIST_COLUMNS));
  }
  if (error) {
    // PGRST205: 표가 없다. 마이그레이션을 실행하기 전에도 배포할 수 있게 공지가 없는 것으로 본다.
    if (error.code === "PGRST205") {
      console.error("[공지 읽기] notices 표가 없습니다. supabase/migrations를 실행하세요.");
      return [];
    }
    throw new Error(`공지 목록 조회 실패: ${error.code} ${error.message}`);
  }
  return data ?? [];
});

const toSummary = (row: ListRow): NoticeSummary => ({
  id: row.id,
  category: row.category,
  title: row.title,
  author: "임원진",
  date: row.notice_date,
  pinned: row.is_pinned,
});

/** 고정한 글이 먼저, 그다음은 최근 날짜 순서. sort는 같은 순위의 순서를 지키므로 고정 여부만 비교한다. */
export async function getNotices(): Promise<NoticeSummary[]> {
  const rows = await readPublished();
  return rows.map(toSummary).sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

/** 관리자가 띄운 배너만 돌려준다. 하나도 없을 때의 예시 배너는 메인 화면에서만 채운다. */
export async function getBannerSlides(): Promise<BannerSlide[]> {
  const rows = await readPublished();
  return rows
    .filter(isBannerLive)
    .sort(compareBanner)
    .map((row) => ({
      href: `/notice/${row.id}`,
      category: row.category,
      title: row.title,
      period: row.banner_text,
      tabTitle: row.title,
      image: bannerImage(row),
    }));
}

/**
 * 공지 하나와 앞뒤 글. 없거나 아직 올리지 않은 번호면 null(화면은 "없는 페이지"로 나온다).
 * 목록은 최근 글이 앞이므로 바로 뒤 칸이 이전 글, 바로 앞 칸이 다음 글이다.
 */
export const getNotice = cache(async (id: number) => {
  const rows = await readPublished();
  const index = rows.findIndex((row) => row.id === id);
  if (index < 0) return null;

  const { data, error } = await createPublicClient()
    .from("notices")
    .select("body, show_apply")
    .eq("id", id)
    .maybeSingle<Pick<NoticeRow, "body" | "show_apply">>();
  if (error) throw new Error(`공지 ${id}번 조회 실패: ${error.code} ${error.message}`);
  if (!data) return null;

  const row = rows[index];
  const item: Notice = {
    ...toSummary(row),
    photo: row.photo_path ? { src: photoUrl(row.photo_path), alt: "" } : null,
    photoCaption: null,
    body: parseNoticeBody(data.body),
    applyDeadline: data.show_apply ? await getApplyDeadline() : null,
  };
  const neighbor = (other: ListRow | undefined) =>
    other ? { id: other.id, title: other.title, date: other.notice_date } : null;
  return { item, previous: neighbor(rows[index + 1]), next: neighbor(rows[index - 1]) };
});

/** 지금 모집을 받는 중이면 마감 시각, 아니면 null. 모집이 끝나면 지원하기 버튼도 사라진다. */
async function getApplyDeadline() {
  const recruitment = await getCurrentRecruitment();
  return recruitment && getPhase(recruitment) === "open"
    ? formatDateTime(recruitment.closes_at)
    : null;
}
