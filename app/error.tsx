"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="narrow">
      <h1>페이지를 불러오지 못했습니다</h1>
      <p className="lead">잠시 후 다시 시도해 주세요. 계속 열리지 않으면 임원진에게 알려 주세요.</p>
      <button className="button" onClick={reset}>다시 시도</button>
    </main>
  );
}
