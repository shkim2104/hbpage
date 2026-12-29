import { Black_Han_Sans } from "next/font/google";
import { formatMonthDay } from "@/lib/format";

/**
 * 날짜 숫자에만 쓰는 굵은 글꼴. 빌드할 때 내려받아 우리 사이트에서 함께 내보내므로
 * 방문자의 브라우저는 구글에 접속하지 않는다. 숫자가 든 latin 조각만 미리 받는다.
 * 빌드가 "Failed to fetch font"로 멈추면 구글 글꼴 서버에 잠시 닿지 못한 것이니 다시 빌드한다.
 */
const dayFont = Black_Han_Sans({ weight: "400", subsets: ["latin"] });

/** 갤러리 게시물 머리의 큰 날짜와 분류. 방문자 화면과 관리자 화면이 같은 모양을 쓴다. */
export function PostDay({ date, category }: { date: string; category: string }) {
  return (
    <span className="post-day">
      <time className={dayFont.className} dateTime={date}>
        {formatMonthDay(date)}
      </time>
      {category}
    </span>
  );
}
