import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { getBannerSlides, getNotices } from "@/lib/content";
import { AdminHead, Panel, PreviewNotice } from "../admin-ui";
import { NoticeTable } from "./notice-table";

export const metadata: Metadata = { title: "공지와 배너" };

export default async function AdminNoticesPage() {
  await requireAdmin();
  const [notices, slides] = await Promise.all([getNotices(), getBannerSlides()]);
  return (
    <>
      <AdminHead title="공지와 배너">
        <Link className="button" href="/admin/notices/new">
          공지 쓰기
        </Link>
      </AdminHead>
      <PreviewNotice />
      <Panel title="메인 배너 순서">
        <ol className="banner-order">
          {slides.map((slide, index) => (
            <li key={slide.noticeId} className="banner-preview">
              <Image src={slide.image.src} alt="" fill sizes="(max-width: 760px) 50vw, 280px" />
              <span className="pill">
                {index + 1}번 {slide.category}
              </span>
              <strong>{notices.find(({ id }) => id === slide.noticeId)?.title}</strong>
            </li>
          ))}
        </ol>
        <p className="panel__note">순서를 바꾸는 기능은 준비 중입니다</p>
      </Panel>
      <NoticeTable notices={notices} bannerIds={slides.map(({ noticeId }) => noticeId)} />
    </>
  );
}
