import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "페이지를 찾을 수 없습니다" };

export default function NotFound() {
  return (
    <SiteShell solidHeader>
      <main id="main" className="message-page" tabIndex={-1}>
        <h1>페이지를 찾을 수 없습니다</h1>
        <p>주소가 바뀌었거나 없는 페이지입니다.</p>
        <Link className="button" href="/">
          홈으로
        </Link>
      </main>
    </SiteShell>
  );
}
