import type {
  Assembly,
  Contact,
  Faq,
  GalleryPhoto,
  Game,
  GameResult,
  Greeting,
  HistoryYear,
  Meeting,
  OfficerTerm,
  Outcome,
  Photo,
  Place,
  Player,
  Position,
  Practice,
  RelatedSite,
  ScheduleEvent,
} from "./types";

// 시안의 임시 문구다. 실제 내용이 정해지면 DB로 옮긴다.
const DATE = "0000-00-00";
const photo = (name: string, position?: string): Photo => ({
  src: `/images/${name}.jpg`,
  alt: "",
  position,
});

export const greeting: Greeting = {
  title: "한방스윙스 홈페이지를\n찾아주셔서 감사합니다",
  paragraphs: [
    "회장 인사말이 들어갈 자리입니다. 첫 문단에는 방문한 분들께 드리는 인사와 한방스윙스가 어떤 동아리인지를 두세 문장으로 적습니다.",
    "둘째 문단에는 부원들이 함께 무엇을 하는지, 야구를 처음 하는 사람도 어떻게 어울릴 수 있는지를 적습니다. 실제 글의 길이에 맞춰 칸은 자연스럽게 늘어납니다.",
    "마지막 문단에는 올해의 목표나 전하고 싶은 말을 적고 인사를 마무리합니다.",
  ],
  role: "회장",
  name: "이름",
  portrait: null,
  groupPhoto: photo("nightwide", "center 45%"),
};

const ACTIVITY = "활동 내용이 들어갈 자리입니다";
const COMPETITION = "대회 참가와 결과가 들어갈 자리입니다";
const EVENT = "주요 행사가 들어갈 자리입니다";

export const history: HistoryYear[] = [
  [ACTIVITY, COMPETITION, EVENT],
  [COMPETITION, ACTIVITY],
  [EVENT, COMPETITION, ACTIVITY],
  [ACTIVITY],
  ["한방스윙스 창단"],
].map((texts, index) => ({
  id: index,
  year: "0000",
  events: texts.map((text) => ({ month: "00월", text })),
}));

export const places: Place[] = [
  {
    id: "field",
    kind: "연습장",
    name: "연습장 이름",
    photo: photo("dirt"),
    mapUrl: null,
    facts: [
      { label: "주소", value: "주소가 들어갈 자리" },
      { label: "연습 시간", value: "매주 0요일 00:00 ~ 00:00" },
      { label: "오시는 길", value: "찾아오는 방법이 들어갈 자리" },
    ],
  },
  {
    id: "room",
    kind: "동아리방",
    name: "건물 이름 000호",
    photo: photo("macro"),
    mapUrl: null,
    facts: [
      { label: "위치", value: "한동대학교 건물 이름 0층 000호" },
      { label: "이용 시간", value: "이용 시간이 들어갈 자리" },
      { label: "오시는 길", value: "찾아오는 방법이 들어갈 자리" },
    ],
  },
];

export const meeting: Meeting = {
  title: "모든 부원이 모이는\n정기 모임",
  description:
    "정기 모임을 소개하는 글이 들어갈 자리입니다. 어떤 요일에 모여 무엇을 하는지, 처음 오는 부원은 무엇을 준비하면 되는지를 두세 문장으로 적습니다.",
  photo: photo("dirt"),
  facts: [
    { label: "일시", value: "매주 0요일 00:00 ~ 00:00" },
    { label: "장소", value: "연습장 이름" },
    { label: "대상", value: "참여 대상이 들어갈 자리" },
  ],
  steps: ["집합과 준비 운동", "기본기 연습", "자체 경기", "정리와 공지"].map((title) => ({
    time: "00:00",
    title,
    description: "순서 설명이 들어갈 자리입니다",
  })),
};

const slot = (title: string, optional = false) => ({ time: "00:00 ~ 00:00", title, optional });

export const practice: Practice = {
  days: [
    { day: "월", slots: [] },
    { day: "화", slots: [slot("연습 내용")] },
    { day: "수", slots: [] },
    { day: "목", slots: [slot("연습 내용"), slot("자율 연습", true)] },
    { day: "금", slots: [] },
  ],
  facts: [
    { label: "장소", value: "연습장 이름" },
    { label: "준비물", value: "준비물이 들어갈 자리" },
    { label: "참여 방법", value: "참여 방법이 들어갈 자리" },
  ],
  title: "평일에는\n기본기를 다집니다",
  description:
    "평일 연습을 소개하는 글이 들어갈 자리입니다. 투구, 타격, 수비 가운데 무엇을 연습하는지, 처음인 부원은 누구와 함께하는지를 적습니다.",
  photo: null,
};

const assemblyFacts = [
  { label: "시기", value: "매 학기 00월" },
  { label: "장소", value: "장소가 들어갈 자리" },
  { label: "주요 내용", value: "안건과 행사가 들어갈 자리" },
];

export const assembly: Assembly = {
  kinds: [
    {
      name: "개강 총회",
      description: "학기를 시작하며 한 학기 계획을 나누는 자리입니다. 자세한 소개가 들어갑니다.",
      photo: photo("night"),
      facts: assemblyFacts,
    },
    {
      name: "종강 총회",
      description: "학기를 마치며 활동을 돌아보는 자리입니다. 자세한 소개가 들어갑니다.",
      photo: null,
      facts: assemblyFacts,
    },
  ],
  past: ["종강 총회", "개강 총회", "종강 총회", "개강 총회"].map((name, index) => ({
    id: index,
    term: "0000년 0학기",
    name,
    place: "장소 이름",
    date: DATE,
  })),
};

export const gallery: GalleryPhoto[] = (
  [
    ["경기", "경기 사진 제목", photo("dirt")],
    ["정기 모임", "정기 모임 사진 제목", null],
    ["평일 연습", "연습 사진 제목", photo("macro")],
    ["경기", "야간 경기 사진 제목", photo("nightwide")],
    ["정기 모임", "사진 제목", null],
    ["평일 연습", "사진 제목", null],
    ["총회", "사진 제목", null],
    ["경기", "사진 제목", null],
    ["총회", "총회 사진 제목", null],
    ["경기", "경기 사진 제목", photo("hero")],
  ] as const
).map(([category, title, image], index) => ({
  id: index + 1,
  category,
  title,
  date: DATE,
  photo: image,
}));

const game: Omit<Game, "id" | "noticeId"> = {
  date: DATE,
  time: "00:00",
  opponent: "상대팀 이름",
  competition: "대회 이름",
  venue: "구장 이름",
};

export const upcomingGames: Game[] = [0, 1, 2].map((index) => ({
  ...game,
  id: index + 1,
  // 임시 경기라 연결할 공지가 없다.
  noticeId: null,
}));

export const gameResults: GameResult[] = (
  ["승", "패", "승", "무", "승", "패", "승", "승"] as Outcome[]
).map((outcome, index) => ({
  ...game,
  id: 100 + index,
  noticeId: null,
  score: { us: 0, them: 0 },
  outcome,
  scoreditUrl: null,
}));

/** 달력이 움직이는 것을 볼 수 있게 이번 달의 시안 날짜(7, 13, 21, 27일)에 임시 일정을 둔다. */
export function placeholderSchedule(month: string): ScheduleEvent[] {
  const meetingEvent = { kind: "모임", title: "정기 모임", venue: "연습장 이름" } as const;
  const gameEvent = { kind: "경기", title: "상대팀 이름", venue: "구장 이름" } as const;
  return [
    { ...gameEvent, day: "07" },
    { ...meetingEvent, day: "13" },
    { ...gameEvent, day: "21" },
    { ...meetingEvent, day: "27" },
  ].map(({ day, ...event }, index) => ({
    ...event,
    id: index + 1,
    date: `${month}-${day}`,
    time: "00:00",
  }));
}

export const players: Player[] = (
  ["투수", "투수", "포수", "내야수", "내야수", "내야수", "외야수", "외야수"] as Position[]
).map((position, index) => ({
  id: index + 1,
  name: "선수 이름",
  number: "00",
  position,
  major: "학부",
  admissionYear: "00학번",
  photo: null,
}));

export const officerTerms: OfficerTerm[] = Array.from({ length: 6 }, (_, index) => ({
  id: index,
  year: "0000",
  members: ["회장", "부회장", "총무", "주장"].map((role) => ({ role, name: "이름", photo: null })),
}));

const ANSWER = "답변이 들어갈 자리입니다.";

export const faqs: Faq[] = [
  {
    id: 1,
    category: "가입",
    question: "야구를 처음 해도 가입할 수 있나요?",
    answer: `${ANSWER} 질문을 누르면 이렇게 아래로 답변이 펼쳐집니다.`,
  },
  { id: 2, category: "가입", question: "가입은 언제, 어떻게 하나요?", answer: ANSWER },
  { id: 3, category: "활동", question: "글러브나 유니폼이 있어야 하나요?", answer: ANSWER },
  { id: 4, category: "가입", question: "회비가 있나요?", answer: ANSWER },
  {
    id: 5,
    category: "활동",
    question: "정기 모임과 평일 연습에 모두 나와야 하나요?",
    answer: ANSWER,
  },
  { id: 6, category: "경기", question: "경기는 누가 나가나요?", answer: ANSWER },
  { id: 7, category: "활동", question: "졸업생도 함께할 수 있나요?", answer: ANSWER },
];

export const contact: Contact = {
  address: "주소와 연락처가 들어갈 자리입니다",
  channels: [
    { label: "이메일", value: "이메일 주소가 들어갈 자리" },
    { label: "인스타그램", value: "계정 이름이 들어갈 자리" },
    { label: "회장 연락처", value: "연락처가 들어갈 자리" },
    { label: "동아리방", value: "건물 이름 000호" },
  ],
  inquiryKinds: [],
};

export const relatedSites: RelatedSite[] = [];
