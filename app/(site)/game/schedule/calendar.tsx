"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { EmptyMessage } from "@/components/list-controls";
import type { ScheduleEvent } from "@/lib/content/types";
import { formatMonthDay, formatWeekday } from "@/lib/format";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const VIEWS = ["달력", "목록"] as const;

/** "YYYY-MM"에서 몇 달 뒤 */
function addMonths(month: string, count: number) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + count, 1)).toISOString().slice(0, 7);
}

/** 앞뒤 달의 날짜를 채워 일요일부터 토요일까지 꽉 찬 주를 만든다. */
function calendarDates(month: string) {
  const [year, number] = month.split("-").map(Number);
  const offset = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, index) =>
    new Date(Date.UTC(year, number - 1, index - offset + 1)).toISOString().slice(0, 10),
  );
}

export function ScheduleCalendar({
  initialMonth,
  events,
}: {
  initialMonth: string;
  events: ScheduleEvent[];
}) {
  const [month, setMonth] = useState(initialMonth);
  const [view, setView] = useState<(typeof VIEWS)[number]>("달력");
  const [year, monthNumber] = month.split("-");
  const dates = calendarDates(month);
  const weeks = Array.from({ length: dates.length / 7 }, (_, index) =>
    dates.slice(index * 7, index * 7 + 7),
  );
  const monthEvents = events.filter(({ date }) => date.startsWith(month));

  return (
    <section aria-label="월별 일정">
      <div className="calendar-head">
        <button
          type="button"
          className="icon-button"
          aria-label="이전 달"
          onClick={() => setMonth(addMonths(month, -1))}
        >
          <ChevronLeftIcon />
        </button>
        <h2 aria-live="polite">
          {year}년 {monthNumber}월
        </h2>
        <button
          type="button"
          className="icon-button"
          aria-label="다음 달"
          onClick={() => setMonth(addMonths(month, 1))}
        >
          <ChevronRightIcon />
        </button>
        <div className="calendar-head__views" role="group" aria-label="보기 방식">
          {VIEWS.map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={name === view}
              onClick={() => setView(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {view === "달력" ? (
        <table className="calendar">
          <thead>
            <tr>
              {WEEKDAYS.map((day) => (
                <th key={day} scope="col">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]}>
                {week.map((date) => (
                  <td key={date} className={date.startsWith(month) ? undefined : "is-outside"}>
                    <time dateTime={date}>{Number(date.slice(8))}</time>
                    {monthEvents
                      .filter((event) => event.date === date)
                      .map((event) => (
                        <p
                          key={event.id}
                          className={`calendar__event ${event.kind === "경기" ? "is-game" : ""}`}
                        >
                          <span className="calendar__event-kind">{event.kind}</span>
                          <span className="calendar__event-detail">
                            {event.title}
                            <br />
                            {event.time} {event.kind === "경기" && event.venue}
                          </span>
                        </p>
                      ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : monthEvents.length === 0 ? (
        <EmptyMessage>이 달에는 일정이 없습니다</EmptyMessage>
      ) : (
        <ul className="game-list game-list--events">
          {monthEvents.map((event) => (
            <li key={event.id}>
              <p className="game-list__date">
                {formatMonthDay(event.date)}
                <small>
                  {formatWeekday(event.date)} {event.time}
                </small>
              </p>
              <span className="tag">{event.kind}</span>
              <strong>{event.title}</strong>
              <p>{event.venue}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
