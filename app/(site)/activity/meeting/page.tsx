import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { SubPage } from "@/components/sub-page";
import { FactGrid } from "@/components/ui";
import { getMeeting } from "@/lib/content";

export const metadata: Metadata = { title: "정기 모임" };

export default async function MeetingPage() {
  const meeting = await getMeeting();
  return (
    <SubPage href="/activity/meeting">
      <div className="intro">
        <div>
          <h2 className="multiline">{meeting.title}</h2>
          <p>{meeting.description}</p>
        </div>
        <Photo photo={meeting.photo} caption="정기 모임 사진 자리" />
      </div>
      <FactGrid className="fact-grid--spaced" facts={meeting.facts} />
      <section className="sub-section">
        <h2 className="sub-section__title">모임 순서</h2>
        <ol className="steps">
          {meeting.steps.map((step) => (
            <li key={step.title}>
              <span className="steps__time">{step.time}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </SubPage>
  );
}
