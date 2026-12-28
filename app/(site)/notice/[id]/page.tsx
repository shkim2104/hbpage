import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Article } from "@/components/article";
import { ArrowIcon } from "@/components/icons";
import { SubPage } from "@/components/sub-page";
import { CategoryTag } from "@/components/ui";
import { getNotice, getNotices } from "@/lib/content";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

/** 이미 있는 공지는 배포할 때 미리 만들고, 그 뒤에 올린 공지는 처음 열 때 만든다. */
export async function generateStaticParams() {
  return (await getNotices()).map(({ id }) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getNotice(Number((await params).id));
  return { title: found?.item.title ?? "공지사항" };
}

export default async function NoticeDetailPage({ params }: Props) {
  const found = await getNotice(Number((await params).id));
  if (!found) notFound();
  const { item: notice, previous, next } = found;
  return (
    <SubPage href="/notice">
      <Article
        tag={<CategoryTag>{notice.category}</CategoryTag>}
        title={notice.title}
        meta={`${notice.author}, ${formatDate(notice.date)}`}
        photo={notice.photo}
        photoCaption={notice.photoCaption}
        wholePhoto
        body={notice.body}
        listHref="/notice"
        neighbors={{ previous, next }}
      >
        {notice.applyDeadline && (
          <div className="apply-banner on-dark">
            <div>
              <strong>지금 지원할 수 있습니다</strong>
              <p>마감 {notice.applyDeadline}</p>
            </div>
            <Link className="button button--inverse" href="/apply">
              지원하기
              <ArrowIcon />
            </Link>
          </div>
        )}
      </Article>
    </SubPage>
  );
}
