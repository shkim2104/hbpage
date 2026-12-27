import type { Metadata } from "next";
import { SubPage } from "@/components/sub-page";
import { getNews } from "@/lib/content";
import { NewsList } from "./news-list";

export const metadata: Metadata = { title: "활동 소식" };

export default async function NewsPage() {
  return (
    <SubPage href="/news">
      <NewsList news={await getNews()} />
    </SubPage>
  );
}
