import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { SubPage } from "@/components/sub-page";
import { getHistory } from "@/lib/content";

export const metadata: Metadata = { title: "연혁" };

export default async function HistoryPage() {
  const history = await getHistory();
  return (
    <SubPage href="/about/history">
      <div className="history">
        <div className="history__intro">
          <h2>
            한방스윙스가
            <br />
            걸어온 길
          </h2>
          <p>창단부터 지금까지의 기록입니다</p>
          <Photo
            photo={{ src: "/images/macro.jpg", alt: "", position: "38% 50%" }}
            caption="옛 사진 자리"
          />
        </div>
        <ol className="history__years">
          {history.map(({ id, year, events }) => (
            <li key={id}>
              <h3>{year}</h3>
              <ul>
                {events.map(({ month, text }) => (
                  <li key={text}>
                    <strong>{month}</strong>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </SubPage>
  );
}
