/** 홈페이지 메뉴. 상단, 전체 메뉴, 하단, 하위 페이지 탭과 경로 표시가 모두 이 목록을 쓴다. */
export type PageLink = { label: string; href: string };

export type Section = {
  label: string;
  /** 펼침 메뉴 왼쪽에 나오는 설명 */
  description: string;
  /** 하위 페이지 상단 이미지에 나오는 설명 */
  lead: string;
  image: string;
  pages: PageLink[];
  /** 메뉴에는 없지만 이 묶음에 속하는 주소 */
  extraPaths?: string[];
};

export const sections: Section[] = [
  {
    label: "동아리 소개",
    description: "한방스윙스를 소개합니다",
    lead: "한동대학교 야구 동아리 한방스윙스를 소개합니다",
    image: "/images/wide.jpg",
    pages: [
      { label: "인사말", href: "/about/greeting" },
      { label: "연혁", href: "/about/history" },
      { label: "연습 장소", href: "/about/place" },
    ],
  },
  {
    label: "활동",
    description: "부원들이 함께하는 활동입니다",
    lead: "한방스윙스 부원들이 함께하는 활동입니다",
    image: "/images/macro.jpg",
    pages: [
      { label: "정기 모임", href: "/activity/meeting" },
      { label: "평일 연습", href: "/activity/practice" },
      { label: "개강·종강 총회", href: "/activity/assembly" },
      { label: "갤러리", href: "/activity/gallery" },
    ],
  },
  {
    label: "경기",
    description: "경기 일정과 결과를 확인하세요",
    lead: "한방스윙스의 경기 일정과 결과입니다",
    image: "/images/nightwide.jpg",
    pages: [
      { label: "경기 일정", href: "/game/schedule" },
      { label: "경기 결과", href: "/game/result" },
    ],
  },
  {
    label: "선수단",
    description: "한방스윙스를 이끄는 사람들입니다",
    lead: "한방스윙스를 이끄는 사람들입니다",
    image: "/images/hero.jpg",
    pages: [
      { label: "선수 소개", href: "/team/player" },
      { label: "역대 임원진", href: "/team/officer" },
    ],
  },
  {
    label: "공지",
    description: "한방스윙스의 새 소식을 전합니다",
    lead: "한방스윙스의 새 소식을 전합니다",
    image: "/images/macro.jpg",
    pages: [
      { label: "공지사항", href: "/notice" },
      { label: "활동 소식", href: "/news" },
    ],
    extraPaths: ["/apply"],
  },
  {
    label: "안내",
    description: "궁금한 점을 알려드립니다",
    lead: "궁금한 점을 알려드립니다",
    image: "/images/wide.jpg",
    pages: [
      { label: "자주 묻는 질문", href: "/info/faq" },
      { label: "문의하기", href: "/info/contact" },
    ],
  },
];

const isWithin = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

/** 주소에 해당하는 메뉴 묶음과 하위 페이지를 찾는다. */
export function findCurrent(pathname: string): { section: Section | null; page: PageLink | null } {
  for (const section of sections) {
    const page = section.pages.find(({ href }) => isWithin(pathname, href)) ?? null;
    if (page || section.extraPaths?.some((path) => isWithin(pathname, path)))
      return { section, page };
  }
  return { section: null, page: null };
}
