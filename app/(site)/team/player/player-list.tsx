"use client";

import { useState } from "react";
import {
  ALL,
  EmptyMessage,
  FilterBar,
  matches,
  Pagination,
  SearchField,
  usePages,
} from "@/components/list-controls";
import { Photo } from "@/components/photo";
import { POSITIONS, type Player } from "@/lib/content/types";

export function PlayerList({ players }: { players: Player[] }) {
  const [position, setPosition] = useState(ALL);
  const [query, setQuery] = useState("");
  const { page, pageCount, setPage, pageItems } = usePages(
    players.filter(
      (player) => (position === ALL || player.position === position) && matches(player.name, query),
    ),
    8,
  );
  return (
    <>
      <FilterBar
        label="포지션"
        options={POSITIONS}
        value={position}
        onChange={(value) => {
          setPosition(value);
          setPage(1);
        }}
      >
        <SearchField
          label="선수 이름 검색"
          placeholder="이름을 입력하세요"
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
      </FilterBar>
      {pageItems.length === 0 && (
        <EmptyMessage>
          {players.length === 0 ? "아직 소개할 선수가 없습니다" : "조건에 맞는 선수가 없습니다"}
        </EmptyMessage>
      )}
      <ul className="people">
        {pageItems.map((player) => (
          <li key={player.id}>
            <Photo
              photo={player.photo}
              placeholder="person"
              sizes="(max-width: 760px) 50vw, 310px"
            />
            <h2>
              {player.name}
              {player.number && (
                <span className="people__number">
                  <span className="sr-only">등번호 </span>
                  {player.number}
                </span>
              )}
            </h2>
            <p>
              {[player.position, `${player.major} ${player.admissionYear}`.trim()]
                .filter(Boolean)
                .join(", ")}
            </p>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={pageCount} onChange={setPage} />
    </>
  );
}
