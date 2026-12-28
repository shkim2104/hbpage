import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { bannerImage, compareBanner, isBannerLive, type NoticeRow } from "@/lib/notices";
import { AdminHead } from "../admin-ui";
import { NoticeManager } from "./notice-manager";

export const metadata: Metadata = { title: "공지와 배너" };

type Row = Omit<NoticeRow, "body" | "show_apply">;

export default async function AdminNoticesPage() {
  const { supabase } = await requireAdmin();
  // 방문자 화면(lib/notices.ts)과 달리 관리자 권한으로 읽어 임시 저장한 글까지 보여 준다.
  const { data, error } = await supabase
    .from("notices")
    .select(
      "id, category, title, notice_date, photo_path, is_published, is_pinned, in_banner, banner_text, banner_until, banner_position",
    )
    .order("notice_date", { ascending: false })
    .order("id", { ascending: false })
    .returns<Row[]>();
  if (error) throw new Error(`관리자 공지 조회 실패: ${error.code} ${error.message}`);

  return (
    <>
      <AdminHead title="공지와 배너">
        <Link className="button" href="/admin/notices/new">
          공지 쓰기
        </Link>
      </AdminHead>
      <NoticeManager
        notices={data.map((row) => ({
          id: row.id,
          category: row.category,
          title: row.title,
          date: row.notice_date,
          isPublished: row.is_published,
          isPinned: row.is_pinned,
          inBanner: row.in_banner,
          isBannerLive: isBannerLive(row),
        }))}
        // 방문자에게 보이는 것과 같은 조건과 순서를 써서 화면이 서로 어긋나지 않게 한다.
        banners={data
          .filter(isBannerLive)
          .sort(compareBanner)
          .map((row) => ({
            id: row.id,
            category: row.category,
            title: row.title,
            image: bannerImage(row.category, row.photo_path).src,
          }))}
      />
    </>
  );
}
