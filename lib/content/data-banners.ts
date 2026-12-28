import { DEFAULT_IMAGES } from "../notices";
import type { BannerSlide } from "./types";

/**
 * 관리자가 배너에 띄운 공지가 하나도 없을 때 메인에 대신 나오는 예시 배너.
 *
 * 쓰이는 순서: app/(site)/page.tsx가 DB의 배너를 읽고, 비어 있으면 이 목록을 쓴다.
 * 배너 공지를 하나라도 켜면 이 목록은 통째로 빠지고 켜 둔 공지만 나온다.
 *
 * 글은 시안의 임시 문구이고 실제 공지가 아니다. 그래서 누르면 공지 상세가 아니라
 * 이미 있는 메뉴 화면(href)으로 보낸다. title의 \n은 화면에서 줄을 바꾸는 자리다.
 */
export const sampleBanners: BannerSlide[] = [
  {
    href: "/apply",
    category: "모집",
    title: "신입 부원을\n모집합니다",
    period: "모집 기간 00월 00일 ~ 00월 00일",
    tabTitle: "신입 부원 모집",
    image: DEFAULT_IMAGES.모집,
  },
  {
    href: "/game/schedule",
    category: "경기",
    title: "다음 경기를\n안내합니다",
    period: "00월 00일 00:00, 구장 이름",
    tabTitle: "다음 경기 안내",
    image: DEFAULT_IMAGES.경기,
  },
  {
    href: "/activity/practice",
    category: "공지",
    title: "정기 연습 일정을\n안내합니다",
    period: "매주 0요일 00:00, 연습 장소",
    tabTitle: "정기 연습 안내",
    image: DEFAULT_IMAGES.공지,
  },
  {
    href: "/notice",
    category: "이벤트",
    title: "이벤트 제목이\n들어갈 자리입니다",
    period: "이벤트 기간 00월 00일 ~ 00월 00일",
    tabTitle: "이벤트 제목 자리",
    image: DEFAULT_IMAGES.이벤트,
  },
];
