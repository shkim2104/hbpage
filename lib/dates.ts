/** 한국 시간으로 오늘("YYYY-MM-DD"). 서버 시계는 UTC라서 9시간을 더한다. */
export const todayInKorea = () =>
  new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** 실제로 있는 날짜인지. new Date는 2월 30일을 3월로 넘기므로 되돌려 비교한다. */
export function isDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
