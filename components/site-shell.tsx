import { getBannerSlides } from "@/lib/content";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** 상단과 하단. solidHeader는 상단 이미지가 없는 화면에서 흰 바탕 메뉴를 쓴다. */
export async function SiteShell(props: { solidHeader?: boolean; children: React.ReactNode }) {
  const recruit = (await getBannerSlides()).find((slide) => slide.category === "모집");
  return (
    <>
      <a className="skip-link" href="#main">
        본문 바로가기
      </a>
      <SiteHeader
        solid={props.solidHeader ?? false}
        recruitCard={recruit ? { title: recruit.title, period: recruit.period } : null}
      />
      {props.children}
      <SiteFooter />
    </>
  );
}
