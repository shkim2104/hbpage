import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import "./site.css";
import "./pages.css";

/**
 * 미리 만들어 둔 화면을 적어도 5분(300초)마다 새로 만든다.
 * 공지를 저장하면 이 시간을 기다리지 않고 바로 바뀐다(app/admin/(protected)/notices/actions.ts).
 * 이 값은 배너를 내리는 날이나 모집 마감처럼 시간이 지나면 저절로 바뀌는 것을 위한 것이다.
 */
export const revalidate = 300;

export const metadata: Metadata = {
  title: { default: "한방스윙스", template: "%s | 한방스윙스" },
  description: "한동대학교 야구 동아리 한방스윙스",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
