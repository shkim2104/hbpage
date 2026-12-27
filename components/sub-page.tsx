import Image from "next/image";
import Link from "next/link";
import { findCurrent } from "@/lib/navigation";

export function PageVisual({ title, lead, image }: { title: string; lead: string; image: string }) {
  return (
    <div className="page-visual on-dark">
      <Image src={image} alt="" fill preload sizes="100vw" />
      <div className="container">
        <h1>{title}</h1>
        <p>{lead}</p>
      </div>
    </div>
  );
}

/** 하위 페이지 공통 틀: 상단 이미지, 탭, 경로 표시, 본문. 메뉴 정보는 lib/navigation.ts에서 찾는다. */
export function SubPage(props: {
  href: string;
  /** 메뉴에 없는 화면(지원하기)이나 상단 이미지를 다르게 할 때만 적는다. */
  title?: string;
  lead?: string;
  image?: string;
  crumb?: string;
  children: React.ReactNode;
}) {
  const { section, page } = findCurrent(props.href);
  if (!section) throw new Error(`메뉴에 없는 주소: ${props.href}`);
  return (
    <>
      <PageVisual
        title={props.title ?? section.label}
        lead={props.lead ?? section.lead}
        image={props.image ?? section.image}
      />
      <div className="page-tabs">
        <div className="container">
          <nav className="page-tabs__list" aria-label={`${section.label} 메뉴`}>
            {section.pages.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item === page ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <nav className="breadcrumb" aria-label="현재 위치">
            <ol>
              <li>
                <Link href="/">홈</Link>
              </li>
              <li>
                <Link href={section.pages[0].href}>{section.label}</Link>
              </li>
              <li aria-current="page">{props.crumb ?? page?.label}</li>
            </ol>
          </nav>
        </div>
      </div>
      <main id="main" className="page-body container" tabIndex={-1}>
        {props.children}
      </main>
    </>
  );
}
