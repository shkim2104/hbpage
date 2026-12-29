import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { DEFAULT_CROP } from "@/lib/banner-crop";
import { todayInKorea } from "@/lib/dates";
import { DEFAULT_IMAGES } from "@/lib/notices";
import { NoticeForm } from "../notice-form";

export const metadata: Metadata = { title: "공지 쓰기" };

export default async function NewNoticePage() {
  await requireAdmin();
  return (
    <NoticeForm
      id={null}
      defaultImages={DEFAULT_IMAGES}
      initial={{
        category: "공지",
        title: "",
        body: "",
        noticeDate: todayInKorea(),
        photoUrl: null,
        bannerCrop: DEFAULT_CROP,
        isPublished: false,
        isPinned: false,
        showApply: false,
        inBanner: false,
        bannerText: "",
        bannerUntil: "",
      }}
    />
  );
}
