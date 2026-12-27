import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { SubPage } from "@/components/sub-page";
import { getOfficerTerms } from "@/lib/content";

export const metadata: Metadata = { title: "역대 임원진" };

export default async function OfficerPage() {
  const [current, ...past] = await getOfficerTerms();
  return (
    <SubPage href="/team/officer">
      {current && (
        <section>
          <h2 className="sub-section__title">{current.year}년 임원진</h2>
          <ul className="people">
            {current.members.map((member) => (
              <li key={member.role}>
                <Photo
                  photo={member.photo}
                  placeholder="person"
                  sizes="(max-width: 760px) 50vw, 310px"
                />
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="sub-section">
        <h2 className="sub-section__title">역대 임원진</h2>
        <ul className="officer-terms">
          {past.map((term) => (
            <li key={term.id}>
              <h3>{term.year}년</h3>
              <dl>
                {term.members.map((member) => (
                  <div key={member.role}>
                    <dt>{member.role}</dt>
                    <dd>{member.name}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </section>
    </SubPage>
  );
}
