import type { ArticleBlock, News, Notice, Photo } from "./types";

// 시안의 임시 문구다. 실제 내용이 정해지면 DB로 옮긴다.
const DATE = "0000-00-00";
const dirt: Photo = { src: "/images/dirt.jpg", alt: "" };
const macro: Photo = { src: "/images/macro.jpg", alt: "" };
const night: Photo = { src: "/images/night.jpg", alt: "" };

const placeholderBody: ArticleBlock[] = [
  { type: "paragraph", text: "공지 본문이 들어갈 자리입니다." },
];

const base = {
  author: "임원진",
  date: DATE,
  pinned: false,
  photo: null,
  photoCaption: null,
  body: placeholderBody,
  applyDeadline: null,
  banner: null,
} satisfies Partial<Notice>;

export const notices: Notice[] = [
  {
    ...base,
    id: 10,
    category: "모집",
    title: "신입 부원을 모집합니다",
    pinned: true,
    photo: { src: "/images/hero.jpg", alt: "" },
    photoCaption: "공지 이미지 자리",
    body: [
      {
        type: "paragraph",
        text: "모집 공지 본문이 들어갈 자리입니다. 어떤 부원을 찾는지, 함께하면 무엇을 하게 되는지를 적습니다. 사진과 글은 관리자 화면에서 올린 그대로 보입니다.",
      },
      { type: "heading", text: "모집 안내" },
      {
        type: "facts",
        items: [
          { label: "모집 기간", value: "00월 00일 00:00 ~ 00월 00일 00:00" },
          { label: "모집 대상", value: "모집 대상이 들어갈 자리" },
          { label: "진행 순서", value: "지원서 제출부터 결과 안내까지의 순서가 들어갈 자리" },
          { label: "문의", value: "연락처가 들어갈 자리" },
        ],
      },
    ],
    applyDeadline: "00월 00일 00:00",
    banner: {
      title: "신입 부원을\n모집합니다",
      period: "모집 기간 00월 00일 ~ 00월 00일",
      tabTitle: "신입 부원 모집",
      image: { src: "/images/hero.jpg", position: "0 0", mobilePosition: "62% 0", scale: 1.097 },
    },
  },
  {
    ...base,
    id: 9,
    category: "공지",
    title: "정기 연습 일정을 안내합니다",
    pinned: true,
    banner: {
      title: "정기 연습 일정을\n안내합니다",
      period: "매주 0요일 00:00, 연습 장소",
      tabTitle: "정기 연습 안내",
      image: {
        src: "/images/macro.jpg",
        position: "0 60%",
        mobilePosition: "60% 50%",
        scale: 1.18,
      },
    },
  },
  {
    ...base,
    id: 8,
    category: "경기",
    title: "다음 경기를 안내합니다",
    banner: {
      title: "다음 경기를\n안내합니다",
      period: "00월 00일 00:00, 구장 이름",
      tabTitle: "다음 경기 안내",
      image: { src: "/images/nightwide.jpg", position: "0 0", mobilePosition: "78% 0" },
    },
  },
  {
    ...base,
    id: 7,
    category: "이벤트",
    title: "이벤트 제목이 들어갈 자리입니다",
    banner: {
      title: "이벤트 제목이\n들어갈 자리입니다",
      period: "이벤트 기간 00월 00일 ~ 00월 00일",
      tabTitle: "이벤트 제목 자리",
      image: { src: "/images/wide.jpg", position: "72% 0", mobilePosition: "77% 0" },
    },
  },
  { ...base, id: 6, category: "공지", title: "공지 제목이 들어갈 자리입니다" },
  { ...base, id: 5, category: "공지", title: "공지 제목이 들어갈 자리입니다" },
  { ...base, id: 4, category: "경기", title: "경기 공지 제목이 들어갈 자리입니다" },
  { ...base, id: 3, category: "이벤트", title: "이벤트 제목이 들어갈 자리입니다" },
  { ...base, id: 2, category: "공지", title: "공지 제목이 들어갈 자리입니다" },
  { ...base, id: 1, category: "공지", title: "공지 제목이 들어갈 자리입니다" },
];

/** 메인 배너에 나오는 공지와 순서 */
export const bannerOrder = [10, 8, 9, 7];

const newsBase = {
  title: "활동 소식 제목이 들어갈 자리입니다",
  summary: "소식의 첫 두세 문장이 미리 보이는 자리입니다.",
  date: DATE,
  photo: null,
  photoCaption: null,
  body: [{ type: "paragraph", text: "활동 소식 본문이 들어갈 자리입니다." }],
} satisfies Partial<News>;

export const news: News[] = [
  {
    ...newsBase,
    id: 7,
    category: "경기",
    title: "가장 최근 활동 소식의 제목이 들어갑니다",
    summary: "소식의 첫 두세 문장이 미리 보이는 자리입니다. 누르면 전체 글과 사진이 열립니다.",
    photo: dirt,
    photoCaption: "활동 사진 자리",
  },
  { ...newsBase, id: 6, category: "정기 모임" },
  { ...newsBase, id: 5, category: "연습", photo: macro },
  { ...newsBase, id: 4, category: "총회" },
  { ...newsBase, id: 3, category: "경기", photo: night },
  { ...newsBase, id: 2, category: "정기 모임" },
  { ...newsBase, id: 1, category: "연습" },
];
