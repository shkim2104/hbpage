import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/article";
import { SubPage } from "@/components/sub-page";
import { getNews, getNewsItem } from "@/lib/content";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getNews()).map(({ id }) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getNewsItem(Number((await params).id));
  return { title: found?.item.title ?? "활동 소식" };
}

export default async function NewsDetailPage({ params }: Props) {
  const found = await getNewsItem(Number((await params).id));
  if (!found) notFound();
  const { item, previous, next } = found;
  return (
    <SubPage href="/news">
      <Article
        tag={<span className="tag">{item.category}</span>}
        title={item.title}
        meta={formatDate(item.date)}
        photo={item.photo}
        photoCaption={item.photoCaption}
        body={item.body}
        listHref="/news"
        neighbors={{ previous, next }}
      />
    </SubPage>
  );
}
