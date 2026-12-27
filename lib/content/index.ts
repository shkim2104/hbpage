/**
 * 화면이 내용을 가져오는 유일한 통로.
 * 지금은 임시 데이터 파일을 돌려주고, 나중에 이 함수들의 안쪽만 DB 조회로 바꾸면 된다.
 */
import * as club from "./data-club";
import { bannerOrder, news, notices } from "./data-notices";
import type { BannerSlide, News, Notice, NoticeSummary } from "./types";

export type * from "./types";

const toSummary = ({ id, category, title, author, date, pinned }: Notice): NoticeSummary => ({
  id,
  category,
  title,
  author,
  date,
  pinned,
});

export async function getBannerSlides(): Promise<BannerSlide[]> {
  return bannerOrder.flatMap((id) => {
    const notice = notices.find((item) => item.id === id);
    return notice?.banner ? [{ ...notice.banner, noticeId: id, category: notice.category }] : [];
  });
}

/** 고정한 글이 먼저, 그다음은 최근 글 순서 */
export async function getNotices(): Promise<NoticeSummary[]> {
  return notices.map(toSummary).sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.id - a.id);
}

type Neighbor = { id: number; title: string; date: string } | null;
export type WithNeighbors<T> = { item: T; previous: Neighbor; next: Neighbor };

function withNeighbors<T extends { id: number; title: string; date: string }>(
  items: T[],
  id: number,
): WithNeighbors<T> | null {
  const sorted = items.toSorted((a, b) => a.id - b.id);
  const index = sorted.findIndex((item) => item.id === id);
  if (index < 0) return null;
  return {
    item: sorted[index],
    previous: sorted[index - 1] ?? null,
    next: sorted[index + 1] ?? null,
  };
}

export async function getNotice(id: number) {
  return withNeighbors(notices, id);
}

export async function getNews(): Promise<News[]> {
  return news;
}

export async function getNewsItem(id: number) {
  return withNeighbors(news, id);
}

/** 메인 화면에는 사진이 있는 최근 소식 두 개를 보여 준다. */
export async function getFeaturedNews(): Promise<News[]> {
  return news.filter((item) => item.photo).slice(0, 2);
}

export async function getUpcomingGames() {
  return club.upcomingGames;
}

export async function getGameResults() {
  return club.gameResults;
}

/** 한국 시간으로 이번 달("YYYY-MM") */
export async function getCurrentMonth() {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 7);
}

export async function getScheduleEvents() {
  return club.placeholderSchedule(await getCurrentMonth());
}

export async function getPlayers() {
  return club.players;
}

/** 첫 번째가 지금 임원진이다. */
export async function getOfficerTerms() {
  return club.officerTerms;
}

export async function getGallery() {
  return club.gallery;
}

export async function getGreeting() {
  return club.greeting;
}

export async function getHistory() {
  return club.history;
}

export async function getPlaces() {
  return club.places;
}

export async function getMeeting() {
  return club.meeting;
}

export async function getPractice() {
  return club.practice;
}

export async function getAssembly() {
  return club.assembly;
}

export async function getFaqs() {
  return club.faqs;
}

export async function getContact() {
  return club.contact;
}

export async function getRelatedSites() {
  return club.relatedSites;
}
