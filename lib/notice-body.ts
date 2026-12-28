import type { ArticleBlock } from "./content/types";

/**
 * 관리자가 적은 공지 본문(글자)을 화면에 그릴 조각(ArticleBlock)으로 바꾼다.
 *
 * 쓰는 법
 *   ## 소제목            → 소제목
 *   | 항목 | 내용 |      → 두 칸짜리 표. 이어진 줄은 한 표로 묶는다.
 *   그 밖의 줄           → 문단. 빈 줄이 문단을 나누고, 문단 안의 줄바꿈은 그대로 보인다.
 *
 * 알고리즘: 위에서부터 한 줄씩 읽는다. 바로 앞 조각과 같은 종류이고 사이에 빈 줄이 없으면
 * 앞 조각에 이어 붙이고, 아니면 새 조각을 만든다. 본문 길이에 비례하는 시간만 걸린다.
 *
 * HTML을 만들지 않고 글자만 돌려주므로 본문에 <script> 같은 것을 적어도 실행되지 않는다.
 */
export function parseNoticeBody(text: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  // 바로 앞 줄이 빈 줄이었는지. 빈 줄이 있으면 앞 조각에 이어 붙이지 않는다.
  let separated = true;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "") {
      separated = true;
      continue;
    }
    const last = separated ? undefined : blocks.at(-1);
    separated = false;

    const heading = /^##\s+(.+)$/.exec(line);
    if (heading) {
      blocks.push({ type: "heading", text: heading[1] });
      continue;
    }

    const row = /^\|([^|]+)\|([^|]+)\|?$/.exec(line);
    if (row) {
      const item = { label: row[1].trim(), value: row[2].trim() };
      if (last?.type === "facts") last.items.push(item);
      else blocks.push({ type: "facts", items: [item] });
      continue;
    }

    if (last?.type === "paragraph") last.text += `\n${line}`;
    else blocks.push({ type: "paragraph", text: line });
  }
  return blocks;
}
