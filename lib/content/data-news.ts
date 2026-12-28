import type { News, Photo } from "./types";

// 시안의 임시 문구다. 실제 내용이 정해지면 DB로 옮긴다.
const DATE = "0000-00-00";
const dirt: Photo = { src: "/images/dirt.jpg", alt: "" };
const macro: Photo = { src: "/images/macro.jpg", alt: "" };
const night: Photo = { src: "/images/night.jpg", alt: "" };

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
