import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import "./site.css";
import "./pages.css";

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
