import type { Metadata } from "next";
import { SubPage } from "@/components/sub-page";
import { getNotices } from "@/lib/content";
import { NoticeList } from "./notice-list";

export const metadata: Metadata = { title: "공지사항" };

export default async function NoticePage() {
  return (
    <SubPage href="/notice">
      <NoticeList notices={await getNotices()} />
    </SubPage>
  );
}
