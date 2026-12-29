export type Photo = { src: string; alt: string; position?: string };

/** 공지 분류. 바꾸려면 DB의 notices 표 category 조건도 새 마이그레이션으로 함께 바꾼다. */
export const NOTICE_CATEGORIES = ["공지", "모집", "경기", "이벤트"] as const;
export type NoticeCategory = (typeof NOTICE_CATEGORIES)[number];

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "facts"; items: Fact[] };

export type Fact = { label: string; value: string };

export type Banner = {
  title: string;
  period: string;
  tabTitle: string;
  /** 배너에서 사진이 보이는 크기와 위치. 값의 쓰임은 lib/banner-crop.ts에 있다. */
  image: {
    src: string;
    position: string;
    /** 키울 때 붙잡는 점. 없으면 왼쪽 위 */
    origin?: string;
    scale?: number;
    mobilePosition: string;
    mobileScale?: number;
  };
};

export type NoticeSummary = {
  id: number;
  category: NoticeCategory;
  title: string;
  author: string;
  date: string;
  pinned: boolean;
};

export type Notice = NoticeSummary & {
  photo: Photo | null;
  photoCaption: string | null;
  body: ArticleBlock[];
  /** 값이 있으면 글 아래에 지원하기 버튼을 넣는다. */
  applyDeadline: string | null;
};

/** href는 배너를 누르면 열리는 화면. 배너마다 달라야 한다(화면에서 배너를 구분하는 열쇠로도 쓴다). */
export type BannerSlide = Banner & { href: string; category: NoticeCategory };

export type NewsCategory = "경기" | "정기 모임" | "연습" | "총회";

export type News = {
  id: number;
  category: NewsCategory;
  title: string;
  summary: string;
  date: string;
  photo: Photo | null;
  photoCaption: string | null;
  body: ArticleBlock[];
};

export type Outcome = "승" | "패" | "무";

export type Game = {
  id: number;
  date: string;
  /** 정하지 않았으면 빈 글자. 장소와 대회 이름도 그렇다. */
  time: string;
  opponent: string;
  competition: string;
  venue: string;
};

export type GameResult = Game & {
  score: { us: number; them: number };
  outcome: Outcome;
  scoreditUrl: string | null;
};

/** 일정 종류. 바꾸려면 DB의 events 표 kind 조건도 새 마이그레이션으로 함께 바꾼다. */
export const SCHEDULE_KINDS = ["경기", "모임", "연습"] as const;
export type ScheduleKind = (typeof SCHEDULE_KINDS)[number];

export type ScheduleEvent = {
  id: number;
  kind: ScheduleKind;
  title: string;
  date: string;
  time: string;
  venue: string;
};

/** 포지션. 바꾸려면 DB의 players 표 position 조건도 새 마이그레이션으로 함께 바꾼다. */
export const POSITIONS = ["투수", "포수", "내야수", "외야수"] as const;
export type Position = (typeof POSITIONS)[number];

export type Player = {
  id: number;
  name: string;
  /** 아직 없으면 빈 글자. 학부와 학번도 그렇다. */
  number: string;
  position: Position;
  major: string;
  admissionYear: string;
  photo: Photo | null;
};

export type OfficerTerm = {
  id: number;
  year: string;
  members: { role: string; name: string; photo: Photo | null }[];
};

/** 갤러리 분류. 바꾸려면 DB의 gallery_posts 표 category 조건도 새 마이그레이션으로 함께 바꾼다. */
export const GALLERY_CATEGORIES = ["정기 모임", "평일 연습", "총회", "경기"] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

/** 게시물 하나에 넣는 사진 수. DB의 gallery_posts_photo_count 조건과 같아야 한다. */
export const MAX_POST_PHOTOS = 20;

export type GalleryPost = {
  id: number;
  category: GalleryCategory;
  /** 적지 않았으면 빈 글자. 화면에는 postTitle()로 분류를 대신 보여 준다. */
  title: string;
  body: string;
  date: string;
  /** 한 장 이상. 첫 번째가 연표에 나오는 대표 사진이다. path는 보관함 안의 위치, src는 화면에 쓸 주소 */
  photos: { path: string; src: string }[];
};

export const postTitle = (post: GalleryPost) => post.title || post.category;

export type Greeting = {
  title: string;
  paragraphs: string[];
  role: string;
  name: string;
  portrait: Photo | null;
  groupPhoto: Photo | null;
};

export type HistoryYear = { id: number; year: string; events: { month: string; text: string }[] };

export type Place = {
  id: string;
  kind: string;
  name: string;
  photo: Photo | null;
  mapUrl: string | null;
  facts: Fact[];
};

export type Meeting = {
  title: string;
  description: string;
  photo: Photo | null;
  facts: Fact[];
  steps: { time: string; title: string; description: string }[];
};

export type Practice = {
  days: { day: string; slots: { time: string; title: string; optional: boolean }[] }[];
  facts: Fact[];
  title: string;
  description: string;
  photo: Photo | null;
};

export type Assembly = {
  kinds: { name: string; description: string; photo: Photo | null; facts: Fact[] }[];
  past: { id: number; term: string; name: string; place: string; date: string }[];
};

export type FaqCategory = "가입" | "활동" | "경기";
export type Faq = { id: number; category: FaqCategory; question: string; answer: string };

export type Contact = { address: string; channels: Fact[]; inquiryKinds: string[] };
export type RelatedSite = { label: string; url: string };
