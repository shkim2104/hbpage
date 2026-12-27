import type { Metadata } from "next";
import { SubPage } from "@/components/sub-page";
import { MoreLink } from "@/components/ui";
import { getCurrentMonth, getScheduleEvents, getUpcomingGames } from "@/lib/content";
import { formatMonthDay, formatWeekday } from "@/lib/format";
import { ScheduleCalendar } from "./calendar";

export const metadata: Metadata = { title: "경기 일정" };

// 달이 바뀌면 달력이 새 달로 시작하도록 한 시간마다 다시 만든다.
export const revalidate = 3600;

export default async function SchedulePage() {
  const [month, events, games] = await Promise.all([
    getCurrentMonth(),
    getScheduleEvents(),
    getUpcomingGames(),
  ]);
  return (
    <SubPage href="/game/schedule">
      <ScheduleCalendar initialMonth={month} events={events} />
      <section className="sub-section">
        <h2 className="sub-section__title">다가오는 경기</h2>
        <ul className="game-list">
          {games.map((game) => (
            <li key={game.id}>
              <p className="game-list__date">
                {formatMonthDay(game.date)}
                <small>
                  {formatWeekday(game.date)} {game.time}
                </small>
              </p>
              <div>
                <strong>한방스윙스 : {game.opponent}</strong>
                <p>{game.competition}</p>
              </div>
              <p>{game.venue}</p>
              {game.noticeId && <MoreLink href={`/notice/${game.noticeId}`}>상세 보기</MoreLink>}
            </li>
          ))}
        </ul>
      </section>
    </SubPage>
  );
}
