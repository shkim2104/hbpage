import Image from "next/image";
import Link from "next/link";
import type { ArticleBlock, Photo as PhotoData, WithNeighbors } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { Photo } from "./photo";

export function Article(props: {
  tag: React.ReactNode;
  title: string;
  meta: string;
  photo: PhotoData | null;
  photoCaption: string | null;
  /** 켜면 사진을 정해진 칸에 맞춰 자르지 않고 전체를 보여 준다. 세로로 긴 포스터가 잘리지 않는다. */
  wholePhoto?: boolean;
  body: ArticleBlock[];
  /** 목록 주소. 이전 글과 다음 글 주소는 여기에 번호를 붙인다. */
  listHref: string;
  neighbors: Pick<WithNeighbors<unknown>, "previous" | "next">;
  children?: React.ReactNode;
}) {
  const neighbors = [
    { label: "이전 글", post: props.neighbors.previous },
    { label: "다음 글", post: props.neighbors.next },
  ];
  return (
    <article className="article">
      <header className="article__head">
        {props.tag}
        <h2>{props.title}</h2>
        <p className="article__meta">{props.meta}</p>
      </header>
      {props.photo && props.wholePhoto && (
        // 사진 크기를 미리 알 수 없어 0으로 두고, 실제 크기는 pages.css의 .article__whole-photo가 정한다.
        <Image
          className="article__whole-photo"
          src={props.photo.src}
          alt={props.photo.alt}
          width={0}
          height={0}
          sizes="(max-width: 1000px) 100vw, 960px"
        />
      )}
      {props.photo && !props.wholePhoto && (
        <Photo
          className="article__photo"
          photo={props.photo}
          caption={props.photoCaption}
          sizes="(max-width: 1000px) 100vw, 960px"
        />
      )}
      <div className="article__body">
        {props.body.map((block, index) => {
          if (block.type === "heading") return <h3 key={index}>{block.text}</h3>;
          if (block.type === "paragraph") return <p key={index}>{block.text}</p>;
          return (
            <dl key={index} className="fact-table">
              {/* 관리자가 같은 항목 이름을 두 번 적을 수 있어 순서를 key로 쓴다. */}
              {block.items.map(({ label, value }, row) => (
                <div key={row}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          );
        })}
      </div>
      {props.children}
      <nav className="article__neighbors" aria-label="다른 글">
        {neighbors.map(({ label, post }) => (
          <div key={label}>
            <span>{label}</span>
            {post ? (
              <Link href={`${props.listHref}/${post.id}`}>{post.title}</Link>
            ) : (
              <span>글이 없습니다</span>
            )}
            {post && <time>{formatDate(post.date)}</time>}
          </div>
        ))}
      </nav>
      <p className="article__back">
        <Link className="button button--outline" href={props.listHref}>
          목록으로
        </Link>
      </p>
    </article>
  );
}
