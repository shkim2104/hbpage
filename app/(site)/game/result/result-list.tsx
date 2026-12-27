"use client";

import { useState } from "react";
import {
  EmptyMessage,
  Pagination,
  usePages,
  YearSelect,
  yearsOf,
} from "@/components/list-controls";
import { ExternalLink, OutcomeBadge } from "@/components/ui";
import type { GameResult } from "@/lib/content/types";
import { formatMonthDay, formatYear } from "@/lib/format";

export function ResultList({ results }: { results: GameResult[] }) {
  const years = yearsOf(results);
  const [year, setYear] = useState(years[0] ?? "");
  const { page, pageCount, setPage, pageItems } = usePages(
    results.filter((game) => game.date.startsWith(year)),
    8,
  );
  return (
    <section className="past-games">
      <div className="section-head">
        <h2>지난 경기</h2>
        <YearSelect
          years={years}
          value={year}
          onChange={(value) => {
            setYear(value);
            setPage(1);
          }}
        />
      </div>
      {pageItems.length === 0 && <EmptyMessage>아직 경기 결과가 없습니다</EmptyMessage>}
      <ul className="game-list game-list--results">
        {pageItems.map((game) => (
          <li key={game.id}>
            <p className="game-list__date">
              {formatMonthDay(game.date)}
              <small>{formatYear(game.date)}</small>
            </p>
            <OutcomeBadge outcome={game.outcome} />
            <div>
              <strong>{game.opponent}</strong>
              <p>{game.competition}</p>
            </div>
            <p className="game-list__score">
              {game.score.us} : {game.score.them}
            </p>
            <ExternalLink href={game.scoreditUrl} label="스코딧 기록" />
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />
    </section>
  );
}
