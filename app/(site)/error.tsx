"use client";

import { PageVisual } from "@/components/sub-page";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <PageVisual title="한방스윙스" lead="한동대학교 야구 동아리" image="/images/wide.jpg" />
      <main id="main" className="message-page" tabIndex={-1}>
        <h2>페이지를 불러오지 못했습니다</h2>
        <p>잠시 후 다시 시도해 주세요. 계속 열리지 않으면 임원진에게 알려 주세요.</p>
        <button className="button" onClick={() => retry()}>
          다시 시도
        </button>
      </main>
    </>
  );
}
