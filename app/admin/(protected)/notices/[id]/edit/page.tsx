import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { cropFromRow } from "@/lib/banner-crop";
import { DEFAULT_IMAGES, type NoticeRow } from "@/lib/notices";
import { photoUrl } from "@/lib/photos";
import { NoticeForm } from "../../notice-form";

export const metadata: Metadata = { title: "공지 수정" };

export default async function EditNoticePage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  const id = Number((await params).id);
  // 주소에 숫자가 아닌 것을 적으면 DB에 묻지 않고 없는 페이지로 보낸다.
  if (!Number.isSafeInteger(id)) notFound();

  // 관리자 권한으로 읽으므로 임시 저장한 글도 나온다.
  const { data, error } = await supabase
    .from("notices")
    .select("*")
    .eq("id", id)
    .maybeSingle<NoticeRow>();
  if (error) throw new Error(`공지 ${id}번 조회 실패: ${error.code} ${error.message}`);
  if (!data) notFound();

  return (
    <NoticeForm
      id={data.id}
      defaultImages={DEFAULT_IMAGES}
      initial={{
        category: data.category,
        title: data.title,
        body: data.body,
        noticeDate: data.notice_date,
        photoUrl: data.photo_path && photoUrl(data.photo_path),
        bannerCrop: cropFromRow(data),
        isPublished: data.is_published,
        isPinned: data.is_pinned,
        showApply: data.show_apply,
        inBanner: data.in_banner,
        bannerText: data.banner_text,
        bannerUntil: data.banner_until ?? "",
      }}
    />
  );
}
