import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { getFaqs } from "@/lib/content";
import {
  AdminHead,
  DisabledSave,
  Panel,
  PreviewNotice,
  RowActions,
  TableScroll,
} from "../admin-ui";

export const metadata: Metadata = { title: "자주 묻는 질문" };

export default async function AdminFaqPage() {
  await requireAdmin();
  const faqs = await getFaqs();
  return (
    <>
      <AdminHead title="자주 묻는 질문">
        <DisabledSave>질문 추가</DisabledSave>
      </AdminHead>
      <PreviewNotice />
      <Panel>
        <TableScroll label="질문 표">
          <table className="table">
            <thead>
              <tr>
                <th>분류</th>
                <th>질문</th>
                <th>
                  <span className="sr-only">관리</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {faqs.map((faq) => (
                <tr key={faq.id}>
                  <td>
                    <span className="tag">{faq.category}</span>
                  </td>
                  <td className="is-title">{faq.question}</td>
                  <td>
                    <RowActions target={faq.question} />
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
