"use client";

import { useState } from "react";
import { EmptyMessage, Pagination, usePages } from "@/components/list-controls";
import { OutcomeBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { hasResult, isWaitingResult, outcomeOf, type EventRow } from "@/lib/event";
import { FormError, Panel, TableScroll, TextField } from "../admin-ui";
import { clearResult, saveResult } from "../schedule/actions";
import { useSave } from "../use-save";

/**
 * 왼쪽은 결과 입력, 오른쪽은 이미 넣은 결과.
 *
 * 입력하는 방법은 세 가지이고, 모두 selectedId로 구분한다.
 *   일정에 있는 경기를 고른다 → 그 경기에 점수를 채운다
 *   고르지 않고 직접 적는다(null) → 경기를 새로 만든다
 *   오른쪽 표에서 "수정"을 누른다 → 이미 넣은 점수를 고친다
 */
export function ResultManager({
  games,
  initialId,
}: {
  games: EventRow[];
  initialId: number | null;
}) {
  const [selectedId, setSelectedId] = useState(initialId);
  // 저장할 때마다 1씩 늘려 빈 입력칸으로 되돌린다.
  const [round, setRound] = useState(0);
  const { message, pending, run } = useSave();

  const selected = games.find(({ id }) => id === selectedId) ?? null;
  const waiting = games.filter(isWaitingResult);
  const { page, pageCount, setPage, pageItems } = usePages(games.filter(hasResult), 10);
  const reset = () => {
    setSelectedId(null);
    setRound((count) => count + 1);
  };

  return (
    <>
      <FormError>{message}</FormError>
      <div className="admin-grid admin-grid--form">
        <Panel title={selected && hasResult(selected) ? "결과 수정" : "결과 입력"}>
          <form
            key={`${selected?.id ?? "new"}-${round}`}
            className="form-grid"
            onSubmit={(event) => {
              // action 속성을 쓰면 저장에 실패했을 때 적은 내용이 지워지므로 직접 보낸다.
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              run(() => saveResult(selected?.id ?? null, formData), reset);
            }}
          >
            {!(selected && hasResult(selected)) && (
              <label className="field is-full">
                <span className="field__label">경기</span>
                <select
                  className="input"
                  value={selected?.id ?? ""}
                  onChange={(event) => setSelectedId(Number(event.target.value) || null)}
                >
                  <option value="">일정에 없는 경기 직접 입력</option>
                  {waiting.map((game) => (
                    <option key={game.id} value={game.id}>
                      {formatDate(game.event_date)} {game.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <TextField
              label="날짜"
              type="date"
              name="event_date"
              defaultValue={selected?.event_date}
              required
            />
            <TextField
              label="상대팀"
              name="title"
              defaultValue={selected?.title}
              placeholder="상대팀 이름"
              maxLength={50}
              required
            />
            <div className="score-fields is-full">
              <label>
                한방스윙스
                <input
                  className="input"
                  type="number"
                  name="score_us"
                  min={0}
                  max={99}
                  defaultValue={selected?.score_us ?? 0}
                  required
                />
              </label>
              <span aria-hidden="true">:</span>
              <label>
                상대팀
                <input
                  className="input"
                  type="number"
                  name="score_them"
                  min={0}
                  max={99}
                  defaultValue={selected?.score_them ?? 0}
                  required
                />
              </label>
            </div>
            <p className="panel__note is-full">승, 패, 무는 점수에 따라 자동으로 표시됩니다</p>
            <TextField
              label="대회 이름"
              name="competition"
              defaultValue={selected?.competition}
              placeholder="대회 이름을 입력하세요"
              maxLength={50}
              optional
              full
            />
            <TextField
              label="스코딧 기록 주소"
              type="url"
              name="scoredit_url"
              defaultValue={selected?.scoredit_url ?? ""}
              placeholder="스코딧의 경기 주소를 붙여넣으세요"
              maxLength={500}
              optional
              full
            />
            <div className="form-buttons is-full">
              <button className="button" disabled={pending}>
                {pending ? "저장하는 중" : "저장하기"}
              </button>
              {selected && (
                <button type="button" className="button button--outline" onClick={reset}>
                  취소
                </button>
              )}
            </div>
          </form>
        </Panel>
        <Panel title="입력한 경기">
          <TableScroll label="입력한 경기 표">
            <table className="table">
              <thead>
                <tr>
                  <th>날짜</th>
                  <th>결과</th>
                  <th>상대팀</th>
                  <th>점수</th>
                  <th>스코딧</th>
                  <th>
                    <span className="sr-only">관리</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((game) => (
                  <tr key={game.id} className={game.id === selectedId ? "is-selected" : ""}>
                    <td>{formatDate(game.event_date)}</td>
                    <td>
                      <OutcomeBadge outcome={outcomeOf(game.score_us ?? 0, game.score_them ?? 0)} />
                    </td>
                    <td className="is-title">{game.title}</td>
                    <td className="is-title">
                      {game.score_us} : {game.score_them}
                    </td>
                    <td>{game.scoredit_url ? "연결됨" : "없음"}</td>
                    <td>
                      <span className="row-actions">
                        <button
                          type="button"
                          aria-label={`${game.title} 경기 결과 수정`}
                          disabled={pending}
                          onClick={() => setSelectedId(game.id)}
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          className="is-danger"
                          aria-label={`${game.title} 경기 결과 삭제`}
                          disabled={pending}
                          onClick={() => {
                            if (
                              confirm(
                                `"${game.title}" 경기의 결과를 지울까요?\n점수만 지워지고 경기는 일정에 남습니다.`,
                              )
                            ) {
                              run(() => clearResult(game.id), reset);
                            }
                          }}
                        >
                          삭제
                        </button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
          {pageItems.length === 0 && <EmptyMessage>아직 입력한 결과가 없습니다</EmptyMessage>}
          {pageCount > 1 && <Pagination page={page} pageCount={pageCount} onChange={setPage} />}
        </Panel>
      </div>
    </>
  );
}
