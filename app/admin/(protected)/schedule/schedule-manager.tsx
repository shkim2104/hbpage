"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyMessage, Pagination, usePages } from "@/components/list-controls";
import { SCHEDULE_KINDS, type ScheduleKind } from "@/lib/content/types";
import { formatDate } from "@/lib/format";
import { hasResult, isUpcoming, isWaitingResult, shortTime, type EventRow } from "@/lib/event";
import { FormError, Panel, SelectField, TableScroll, TextField } from "../admin-ui";
import { useSave } from "../use-save";
import { deleteEvent, saveEvent } from "./actions";

const VIEWS = ["다가오는 일정", "지난 일정"] as const;

/**
 * 왼쪽은 일정 추가와 수정, 오른쪽은 목록.
 * "수정"을 누르면 그 일정이 왼쪽 입력칸에 채워진다. 입력칸은 key가 바뀔 때마다 새로 만들어져
 * 앞에서 적던 값이 섞이지 않는다.
 */
export function ScheduleManager({ events }: { events: EventRow[] }) {
  const [editing, setEditing] = useState<EventRow | null>(null);
  // 새 일정을 저장할 때마다 1씩 늘려 빈 입력칸으로 되돌린다.
  const [round, setRound] = useState(0);
  const [view, setView] = useState<(typeof VIEWS)[number]>("다가오는 일정");
  const { message, pending, run } = useSave();

  // 결과를 기다리는 경기는 날짜가 지났어도 잊지 않도록 다가오는 일정에 남겨 둔다.
  const isCurrent = (event: EventRow) => isUpcoming(event) || isWaitingResult(event);
  const shown =
    view === "다가오는 일정"
      ? events.filter(isCurrent).toReversed()
      : events.filter((event) => !isCurrent(event));
  const { page, pageCount, setPage, pageItems } = usePages(shown, 10);

  const reset = () => {
    setEditing(null);
    setRound((count) => count + 1);
  };
  const venues = [...new Set(events.map(({ venue }) => venue).filter(Boolean))];

  return (
    <>
      <FormError>{message}</FormError>
      <div className="admin-grid admin-grid--form">
        <Panel title={editing ? "일정 수정" : "일정 추가"}>
          <EventForm
            key={editing ? `edit-${editing.id}` : `new-${round}`}
            event={editing}
            venues={venues}
            pending={pending}
            onSubmit={(formData) => run(() => saveEvent(editing?.id ?? null, formData), reset)}
            onCancel={reset}
          />
        </Panel>
        <Panel
          title="일정 목록"
          aside={
            <div role="group" aria-label="보기">
              {VIEWS.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="chip"
                  aria-pressed={name === view}
                  onClick={() => {
                    setView(name);
                    setPage(1);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          }
        >
          <TableScroll label={`${view} 표`}>
            <table className="table">
              <thead>
                <tr>
                  <th>날짜</th>
                  <th>종류</th>
                  <th>내용</th>
                  <th>장소</th>
                  <th>
                    <span className="sr-only">관리</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((event) => (
                  <tr key={event.id} className={event.id === editing?.id ? "is-selected" : ""}>
                    <td>
                      {formatDate(event.event_date)} {shortTime(event.event_time)}
                    </td>
                    <td>
                      <span className="tag">{event.kind}</span>
                    </td>
                    <td className="is-title">{event.title}</td>
                    <td>{event.venue}</td>
                    <td>
                      <span className="row-actions">
                        <button
                          type="button"
                          aria-label={`${event.title} 수정`}
                          disabled={pending}
                          onClick={() => setEditing(event)}
                        >
                          수정
                        </button>
                        {(isWaitingResult(event) || hasResult(event)) && (
                          <Link
                            href={`/admin/results?game=${event.id}`}
                            aria-label={`${event.title} 경기 결과`}
                          >
                            {hasResult(event) ? "결과 수정" : "결과 입력"}
                          </Link>
                        )}
                        <button
                          type="button"
                          className="is-danger"
                          aria-label={`${event.title} 삭제`}
                          disabled={pending}
                          onClick={() => {
                            const extra = hasResult(event) ? "경기 결과도 함께 지워집니다. " : "";
                            if (
                              confirm(
                                `"${event.title}" 일정을 지울까요?\n${extra}되돌릴 수 없습니다.`,
                              )
                            ) {
                              run(() => deleteEvent(event.id), reset);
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
          {pageItems.length === 0 && (
            <EmptyMessage>
              {view === "다가오는 일정" ? "다가오는 일정이 없습니다" : "지난 일정이 없습니다"}
            </EmptyMessage>
          )}
          {pageCount > 1 && <Pagination page={page} pageCount={pageCount} onChange={setPage} />}
        </Panel>
      </div>
    </>
  );
}

function EventForm(props: {
  event: EventRow | null;
  venues: string[];
  pending: boolean;
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}) {
  const { event, pending } = props;
  // 종류에 따라 입력칸의 이름이 달라지므로 이것만 state로 둔다.
  const [kind, setKind] = useState<ScheduleKind>(event?.kind ?? "경기");
  const isGame = kind === "경기";
  return (
    <form
      className="form-grid"
      onSubmit={(submit) => {
        // action 속성을 쓰면 저장에 실패했을 때 적은 내용이 지워지므로 직접 보낸다.
        submit.preventDefault();
        props.onSubmit(new FormData(submit.currentTarget));
      }}
    >
      <SelectField
        label="종류"
        name="kind"
        options={SCHEDULE_KINDS}
        value={kind}
        onChange={(change) => setKind(change.target.value as ScheduleKind)}
        full
      />
      <TextField
        label="날짜"
        type="date"
        name="event_date"
        defaultValue={event?.event_date}
        required
      />
      <TextField
        label="시간"
        type="time"
        name="event_time"
        defaultValue={shortTime(event?.event_time ?? null)}
        optional
      />
      <TextField
        label={isGame ? "상대팀" : "일정 이름"}
        name="title"
        defaultValue={event?.title}
        placeholder={isGame ? "상대팀 이름" : "예: 정기 모임"}
        maxLength={50}
        required
        full
      />
      <TextField
        label="장소"
        name="venue"
        defaultValue={event?.venue}
        placeholder="장소를 입력하세요"
        // 전에 적은 장소를 골라 쓸 수 있게 보여 준다.
        list="venue-list"
        maxLength={50}
        optional
        full
      />
      <datalist id="venue-list">
        {props.venues.map((venue) => (
          <option key={venue} value={venue} />
        ))}
      </datalist>
      {isGame && (
        <TextField
          label="대회 이름"
          name="competition"
          defaultValue={event?.competition}
          placeholder="대회 이름을 입력하세요"
          maxLength={50}
          optional
          full
        />
      )}
      <div className="form-buttons is-full">
        <button className="button" disabled={pending}>
          {pending ? "저장하는 중" : "저장하기"}
        </button>
        {event && (
          <button type="button" className="button button--outline" onClick={props.onCancel}>
            수정 취소
          </button>
        )}
      </div>
    </form>
  );
}
