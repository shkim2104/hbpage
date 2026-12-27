"use client";

import { useState } from "react";
import { ALL, FilterBar } from "@/components/list-controls";
import { Photo } from "@/components/photo";
import type { Player, Position } from "@/lib/content/types";
import { DisabledSave, DropZone, Panel, SelectField, Switch, TextField } from "../admin-ui";

const POSITIONS: Position[] = ["투수", "포수", "내야수", "외야수"];

export function PlayerEditor({ players }: { players: Player[] }) {
  const [position, setPosition] = useState(ALL);
  const [selectedId, setSelectedId] = useState(players[0]?.id);
  const selected = players.find(({ id }) => id === selectedId);
  return (
    <div className="admin-grid admin-grid--detail">
      <div>
        <FilterBar label="포지션" options={POSITIONS} value={position} onChange={setPosition} />
        <ul className="pick-cards">
          {players
            .filter((player) => position === ALL || player.position === position)
            .map((player) => (
              <li key={player.id}>
                <button
                  type="button"
                  className="pick-card"
                  aria-pressed={player.id === selectedId}
                  onClick={() => setSelectedId(player.id)}
                >
                  <Photo photo={player.photo} placeholder="person" sizes="200px" />
                  <span className="pick-card__text">
                    <strong>
                      {player.number} {player.name}
                    </strong>
                    {player.position}
                  </span>
                </button>
              </li>
            ))}
        </ul>
      </div>
      {selected && (
        <Panel title="선수 정보 수정">
          <Photo className="edit-photo" photo={selected.photo} placeholder="person" sizes="400px" />
          <DropZone title="사진 바꾸기" hint="JPG 파일을 끌어다 놓으세요" />
          <div key={selected.id} className="form-grid">
            <TextField label="이름" defaultValue={selected.name} />
            <TextField label="등번호" defaultValue={selected.number} />
            <SelectField label="포지션" options={POSITIONS} defaultValue={selected.position} />
            <TextField label="학번" defaultValue={selected.admissionYear} />
            <TextField label="학부" defaultValue={selected.major} full />
            <p className="line line--first is-full">
              <strong>홈페이지에 표시</strong>
              <Switch label="홈페이지에 표시" checked />
            </p>
            <button type="button" className="button button--outline" disabled>
              삭제
            </button>
            <DisabledSave />
          </div>
        </Panel>
      )}
    </div>
  );
}
