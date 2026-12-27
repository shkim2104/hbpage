import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { getOfficerTerms } from "@/lib/content";
import {
  AdminHead,
  DisabledSave,
  Panel,
  PreviewNotice,
  RowActions,
  TableScroll,
} from "../admin-ui";

export const metadata: Metadata = { title: "임원진" };

export default async function AdminOfficersPage() {
  await requireAdmin();
  const terms = await getOfficerTerms();
  return (
    <>
      <AdminHead title="임원진">
        <DisabledSave>임원진 추가</DisabledSave>
      </AdminHead>
      <PreviewNotice />
      <Panel>
        <TableScroll label="임원진 표">
          <table className="table">
            <thead>
              <tr>
                <th>연도</th>
                {terms[0]?.members.map(({ role }) => (
                  <th key={role}>{role}</th>
                ))}
                <th>
                  <span className="sr-only">관리</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {terms.map((term) => (
                <tr key={term.id}>
                  <td className="is-title">{term.year}년</td>
                  {term.members.map(({ role, name }) => (
                    <td key={role}>{name}</td>
                  ))}
                  <td>
                    <RowActions target={`${term.year}년 임원진`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </Panel>
    </>
  );
}
