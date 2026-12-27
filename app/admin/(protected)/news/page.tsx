import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { getNews } from "@/lib/content";
import { formatDate } from "@/lib/format";
import {
  AdminHead,
  DisabledSave,
  Panel,
  PreviewNotice,
  RowActions,
  TableScroll,
} from "../admin-ui";

export const metadata: Metadata = { title: "활동 소식" };

export default async function AdminNewsPage() {
  await requireAdmin();
  const news = await getNews();
  return (
    <>
      <AdminHead title="활동 소식">
        <DisabledSave>소식 쓰기</DisabledSave>
      </AdminHead>
      <PreviewNotice />
      <Panel>
        <TableScroll label="활동 소식 표">
          <table className="table">
            <thead>
              <tr>
                <th>분류</th>
                <th>제목</th>
                <th>사진</th>
                <th>날짜</th>
                <th>
                  <span className="sr-only">관리</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {news.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="tag">{item.category}</span>
                  </td>
                  <td className="is-title">{item.title}</td>
                  <td>{item.photo ? "있음" : "없음"}</td>
                  <td>{formatDate(item.date)}</td>
                  <td>
                    <RowActions target={item.title} />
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
