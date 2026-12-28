import Link from "next/link";
import { getContact, getRelatedSites } from "@/lib/content";
import { sections } from "@/lib/navigation";
import { ChevronDownIcon } from "./icons";

/** 모든 공개 화면의 하단. 메뉴는 lib/navigation.ts를 그대로 따른다. */
export async function SiteFooter() {
  const [contact, relatedSites] = await Promise.all([getContact(), getRelatedSites()]);
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <nav className="site-footer__menu" aria-label="하단 메뉴">
          {sections.map((section) => (
            <div key={section.label}>
              <strong>{section.label}</strong>
              <ul>
                {section.pages.map((page) => (
                  <li key={page.href}>
                    <Link href={page.href}>{page.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <details className="related-sites">
            <summary>
              관련 사이트
              <ChevronDownIcon />
            </summary>
            {relatedSites.length > 0 ? (
              <ul>
                {relatedSites.map((site) => (
                  <li key={site.url}>
                    <a href={site.url} target="_blank" rel="noopener noreferrer">
                      {site.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>아직 등록한 사이트가 없습니다</p>
            )}
          </details>
        </nav>
        <div className="site-footer__bottom">
          <div>
            <p className="logo">한방스윙스</p>
            <p>{contact.address}</p>
            <p>
              <Link className="site-footer__policy" href="/privacy">
                개인정보 처리방침
              </Link>
            </p>
          </div>
          <p>
            홈페이지를 준비하고 있습니다. 숫자, 일정, 이름, 문구는 모두 임시이며 사진은 가상
            이미지입니다.
          </p>
        </div>
      </div>
    </footer>
  );
}
