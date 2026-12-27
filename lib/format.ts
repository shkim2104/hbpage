/** 내용 데이터의 날짜는 "YYYY-MM-DD" 문자열이다. 임시 데이터의 "0000-00-00"도 그대로 표시할 수 있다. */
export const formatDate = (date: string) => date.replaceAll("-", ".");
export const formatMonthDay = (date: string) => date.slice(5).replace("-", ".");
export const formatYear = (date: string) => `${date.slice(0, 4)}년`;

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 임시 날짜는 요일을 알 수 없어 시안처럼 "0요일"로 둔다. */
export function formatWeekday(date: string) {
  const time = Date.parse(date);
  return `${Number.isNaN(time) ? "0" : WEEKDAYS[new Date(time).getUTCDay()]}요일`;
}
