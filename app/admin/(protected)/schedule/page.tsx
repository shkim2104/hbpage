import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import type { ScheduleKind } from "@/lib/content";
import {
  AdminHead,
  DisabledSave,
  Panel,
  PreviewNotice,
  RowActions,
  SelectField,
  TableScroll,
  TextField,
} from "../admin-ui";

export const metadata: Metadata = { title: "경기 일정" };

const titles: Record<ScheduleKind, string> = {
  경기: "상대팀 이름",
  모임: "정기 모임",
  연습: "평일 연습",
};
const kinds: ScheduleKind[] = ["경기", "모임", "경기", "모임", "연습", "경기"];

export default async function AdminSchedulePage() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="경기 일정" />
      <PreviewNotice />
      <div className="admin-grid admin-grid--form">
        <Panel title="일정 추가">
          <div className="form-grid">
            <SelectField label="종류" options={["경기", "모임", "연습"]} full />
            <TextField label="날짜" placeholder="0000.00.00" />
            <TextField label="시간" placeholder="00:00" />
            <TextField label="상대팀" placeholder="상대팀 이름" full />
            <SelectField label="장소" options={["연습장 이름"]} full />
            <TextField label="대회 이름" placeholder="대회 이름을 입력하세요" optional full />
            <DisabledSave />
          </div>
        </Panel>
        <Panel title="다가오는 일정">
          <TableScroll label="다가오는 일정 표">
            <table className="table">
              <thead>
                <tr>
                  <th>날짜</th>
                  <th>종류</th>
                  <th>내용</th>
                  <th>장소</th>
                  <th>
                    <span className="sr-only">관리</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {kinds.map((kind, index) => (
                  <tr key={index}>
                    <td>00.00 00:00</td>
                    <td>
                      <span className="tag">{kind}</span>
                    </td>
                    <td className="is-title">{titles[kind]}</td>
                    <td>구장 이름</td>
                    <td>
                      <RowActions
                        target={titles[kind]}
                        actions={kind === "경기" ? ["수정", "결과 입력"] : undefined}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </Panel>
      </div>
    </>
  );
}
