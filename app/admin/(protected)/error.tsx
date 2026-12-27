"use client";

export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="panel message-page">
      <h1>불러오지 못했습니다</h1>
      <p>잠시 후 다시 시도해 주세요.</p>
      <button className="button" onClick={() => retry()}>
        다시 시도
      </button>
    </div>
  );
}
