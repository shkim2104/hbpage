import Image from "next/image";
import Link from "next/link";
import { CategoryTag, MoreLink } from "@/components/ui";
import { ArrowIcon } from "@/components/icons";
import { Photo } from "@/components/photo";
import {
  getBannerSlides,
  getFeaturedNews,
  getGameResults,
  getNotices,
  getUpcomingGames,
  sampleBanners,
} from "@/lib/content";
import { formatDate, formatMonthDay } from "@/lib/format";
import { BannerCarousel } from "./banner-carousel";

const activities = [
  {
    title: "정기 모임",
    text: "모든 부원이 함께 모이는 자리입니다",
    image: "/images/macro.jpg",
    href: "/activity/meeting",
  },
  {
    title: "평일 연습",
    text: "평일에 모여 기본기를 다집니다",
    image: "/images/night.jpg",
    href: "/activity/practice",
  },
  {
    title: "개강·종강 총회",
    text: "학기의 시작과 끝을 함께합니다",
    image: "/images/dirt.jpg",
    href: "/activity/assembly",
  },
];

export default async function HomePage() {
  const [slides, upcomingGames, results, news, notices] = await Promise.all([
    getBannerSlides(),
    getUpcomingGames(),
    getGameResults(),
    getFeaturedNews(),
    getNotices(),
  ]);
  const nextGame = upcomingGames.at(0);

  return (
    <main id="main" tabIndex={-1}>
      <h1 className="sr-only">한방스윙스</h1>
      {/* 관리자가 띄운 배너가 없으면 예시 배너를 보여 준다. */}
      <BannerCarousel slides={slides.length > 0 ? slides : sampleBanners} />

      <section className="activity-cards on-dark" aria-label="활동">
        {activities.map((activity) => (
          <Link key={activity.href} href={activity.href} className="activity-card">
            <Image src={activity.image} alt="" fill sizes="(max-width: 760px) 100vw, 34vw" />
            <h2>{activity.title}</h2>
            <p>{activity.text}</p>
            <span className="more-link">
              자세히 보기
              <ArrowIcon />
            </span>
          </Link>
        ))}
      </section>

      <section className="home-games">
        <div className="container">
          <div className="section-head">
            <h2>경기</h2>
            <MoreLink href="/game/schedule">전체 일정과 결과</MoreLink>
          </div>
          <div className="home-games__grid">
            <div className="next-game">
              <h3>다음 경기</h3>
              {nextGame ? (
                <>
                  <div className="next-game__teams">
                    <div>
                      <span className="team-logo" aria-hidden="true">
                        로고
                      </span>
                      한방스윙스
                    </div>
                    <span className="next-game__versus">VS</span>
                    <div>
                      <span className="team-logo" aria-hidden="true">
                        로고
                      </span>
                      {nextGame.opponent}
                    </div>
                  </div>
                  <dl>
                    <dt>일시</dt>
                    <dd>
                      {nextGame.date.replace(/(\d+)-(\d+)-(\d+)/, "$1년 $2월 $3일")}{" "}
                      {nextGame.time || "시간 미정"}
                    </dd>
                    <dt>장소</dt>
                    <dd>{nextGame.venue || "장소 미정"}</dd>
                    {nextGame.competition && (
                      <>
                        <dt>대회</dt>
                        <dd>{nextGame.competition}</dd>
                      </>
                    )}
                  </dl>
                </>
              ) : (
                <p>아직 잡힌 경기가 없습니다</p>
              )}
            </div>
            <table className="recent-games">
              <caption className="sr-only">최근 경기 결과</caption>
              <thead>
                <tr>
                  <th>날짜</th>
                  <th>경기</th>
                  <th>점수</th>
                  <th>결과</th>
                </tr>
              </thead>
              <tbody>
                {results.length === 0 && (
                  <tr>
                    <td colSpan={4}>아직 경기 결과가 없습니다</td>
                  </tr>
                )}
                {results.slice(0, 5).map((game) => (
                  <tr key={game.id}>
                    <td>{formatMonthDay(game.date)}</td>
                    <td>
                      <strong>한방스윙스 : {game.opponent}</strong>
                      <small>{[game.competition, game.venue].filter(Boolean).join(", ")}</small>
                    </td>
                    <td className="recent-games__score">
                      {game.score.us} : {game.score.them}
                    </td>
                    <td>
                      <strong>{game.outcome}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="home-news">
        <div className="container">
          <div className="section-head">
            <h2>공지와 이벤트</h2>
            <MoreLink href="/notice">전체 보기</MoreLink>
          </div>
          <div className="home-news__grid">
            {news.map((item) => (
              <Link key={item.id} href={`/news/${item.id}`} className="news-card">
                <Photo photo={item.photo} />
                <span className="news-card__category">{item.category}</span>
                <h3>{item.title}</h3>
                <time>{formatDate(item.date)}</time>
              </Link>
            ))}
            <div className="home-notices">
              <h3>공지사항</h3>
              <ul>
                {notices.slice(0, 4).map((notice) => (
                  <li key={notice.id}>
                    <Link href={`/notice/${notice.id}`}>
                      <CategoryTag>{notice.category}</CategoryTag>
                      {notice.title}
                      <time>{formatDate(notice.date)}</time>
                    </Link>
                  </li>
                ))}
              </ul>
              {notices.length === 0 && <p>아직 올린 공지가 없습니다</p>}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
