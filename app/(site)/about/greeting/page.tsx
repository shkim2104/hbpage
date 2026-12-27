import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { SubPage } from "@/components/sub-page";
import { getGreeting } from "@/lib/content";

export const metadata: Metadata = { title: "인사말" };

export default async function GreetingPage() {
  const greeting = await getGreeting();
  return (
    <SubPage href="/about/greeting">
      <div className="greeting">
        <Photo
          className="greeting__portrait"
          photo={greeting.portrait}
          placeholder="person"
          caption="회장 사진 자리"
        />
        <div className="greeting__text">
          <h2 className="multiline">{greeting.title}</h2>
          {greeting.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p className="greeting__sign">
            <span>한방스윙스 {greeting.role}</span>
            <strong>{greeting.name}</strong>
          </p>
        </div>
      </div>
      <Photo
        className="greeting__group"
        photo={greeting.groupPhoto}
        caption="단체 사진 자리"
        sizes="100vw"
      />
    </SubPage>
  );
}
