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
      {props.photo && (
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
              {block.items.map(({ label, value }) => (
                <div key={label}>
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
