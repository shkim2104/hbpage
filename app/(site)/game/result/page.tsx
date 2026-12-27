import type { Metadata } from "next";
import { SubPage } from "@/components/sub-page";
import { ExternalLink } from "@/components/ui";
import { getGameResults } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { ResultList } from "./result-list";

export const metadata: Metadata = { title: "경기 결과" };

export default async function ResultPage() {
  const results = await getGameResults();
  const latest = results.at(0);
  return (
    <SubPage href="/game/result">
      {latest && (
        <section className="latest-game on-dark" aria-label="최근 경기">
          <div>
            <h2>최근 경기</h2>
            <p>{formatDate(latest.date)}</p>
            <p>{latest.competition}</p>
          </div>
          <p className="latest-game__score">
            <span>한방스윙스</span>
            <strong>
              {latest.score.us} : {latest.score.them}
            </strong>
            <span>{latest.opponent}</span>
          </p>
          <ExternalLink href={latest.scoreditUrl} label="스코딧 기록" />
        </section>
      )}
      <ResultList results={results} />
    </SubPage>
  );
}
