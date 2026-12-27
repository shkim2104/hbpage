import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { SubPage } from "@/components/sub-page";
import { getAssembly } from "@/lib/content";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "개강·종강 총회" };

export default async function AssemblyPage() {
  const { kinds, past } = await getAssembly();
  return (
    <SubPage href="/activity/assembly">
      <div className="assemblies">
        {kinds.map((kind) => (
          <section key={kind.name}>
            <Photo photo={kind.photo} caption={`${kind.name} 사진 자리`} />
            <h2>{kind.name}</h2>
            <p>{kind.description}</p>
            <dl>
              {kind.facts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <section className="sub-section">
        <h2 className="sub-section__title">지난 총회</h2>
        <table className="table past-assemblies">
          <thead>
            <tr>
              <th>학기</th>
              <th>총회</th>
              <th>장소</th>
              <th>날짜</th>
            </tr>
          </thead>
          <tbody>
            {past.map((item) => (
              <tr key={item.id}>
                <td>{item.term}</td>
                <td className="is-title">{item.name}</td>
                <td>{item.place}</td>
                <td className="is-muted">{formatDate(item.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </SubPage>
  );
}
