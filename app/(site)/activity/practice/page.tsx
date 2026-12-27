import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { SubPage } from "@/components/sub-page";
import { FactGrid } from "@/components/ui";
import { getPractice } from "@/lib/content";

export const metadata: Metadata = { title: "평일 연습" };

export default async function PracticePage() {
  const practice = await getPractice();
  return (
    <SubPage href="/activity/practice">
      <div className="section-head">
        <h2>이번 학기 평일 연습 시간</h2>
      </div>
      <ul className="week">
        {practice.days.map(({ day, slots }) => (
          <li key={day}>
            <h3>{day}</h3>
            <div className="week__slots">
              {slots.length === 0 && <p className="week__empty">연습 없음</p>}
              {slots.map((slot) => (
                <p
                  key={slot.title}
                  className={`week__slot ${slot.optional ? "week__slot--optional" : ""}`}
                >
                  <strong>{slot.time}</strong>
                  {slot.title}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <FactGrid className="fact-grid--spaced" facts={practice.facts} />
      <section className="sub-section intro">
        <div>
          <h2 className="multiline">{practice.title}</h2>
          <p>{practice.description}</p>
        </div>
        <Photo photo={practice.photo} caption="평일 연습 사진 자리" />
      </section>
    </SubPage>
  );
}
