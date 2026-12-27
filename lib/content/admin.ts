/** 관리자 미리보기 화면에만 쓰는 임시 데이터 */
export type Inquiry = {
  id: number;
  answered: boolean;
  kind: string;
  title: string;
  sender: string;
  email: string;
  date: string;
  body: string;
};

export type Member = {
  id: number;
  name: string;
  email: string;
  joinedAt: string;
  lastLoginAt: string;
  isAdmin: boolean;
  isMe: boolean;
};

export type EditablePage = { label: string; title: string; body: string };

const DATE = "0000-00-00";

export async function getInquiries(): Promise<Inquiry[]> {
  return [false, false, true, false, true, true, true].map((answered, index) => ({
    id: index + 1,
    answered,
    kind: "문의 종류",
    title: "문의 제목",
    sender: "이름",
    email: "name@example.com",
    date: DATE,
    body: "보낸 사람이 적은 문의 내용이 보이는 자리입니다.",
  }));
}

export async function getMembers(): Promise<Member[]> {
  return Array.from({ length: 8 }, (_, index) => ({
    id: index + 1,
    name: "이름",
    email: "name@example.com",
    joinedAt: DATE,
    lastLoginAt: DATE,
    isAdmin: index < 3,
    isMe: index === 0,
  }));
}

export async function getEditablePages(): Promise<EditablePage[]> {
  return [
    "인사말",
    "연혁",
    "연습 장소",
    "정기 모임",
    "평일 연습",
    "개강·종강 총회",
    "하단 연락처",
  ].map((label) => ({
    label,
    title: label === "인사말" ? "한방스윙스 홈페이지를 찾아주셔서 감사합니다" : label,
    body: `${label} 본문을 적는 자리입니다. 저장하면 홈페이지에 바로 바뀝니다.`,
  }));
}
