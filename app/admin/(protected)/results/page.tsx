import type { Metadata } from "next";
import { OutcomeBadge } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";
import { getGameResults } from "@/lib/content";
import { formatMonthDay } from "@/lib/format";
import {
  AdminHead,
  DisabledSave,
  Panel,
  PreviewNotice,
  RowActions,
  TableScroll,
  TextField,
} from "../admin-ui";

export const metadata: Metadata = { title: "경기 결과" };

export default async function AdminResultsPage() {
  await requireAdmin();
  const results = await getGameResults();
  return (
    <>
      <AdminHead title="경기 결과" />
      <PreviewNotice />
      <div className="admin-grid admin-grid--form">
        <Panel title="결과 입력">
          <div className="form-grid">
            <TextField label="날짜" placeholder="0000.00.00" />
            <TextField label="상대팀" placeholder="상대팀 이름" />
            <div className="score-fields is-full">
              <label>
                한방스윙스
                <input className="input" type="number" min={0} defaultValue={0} />
              </label>
              <span aria-hidden="true">:</span>
              <label>
                상대팀
                <input className="input" type="number" min={0} defaultValue={0} />
              </label>
            </div>
            <p className="panel__note is-full">승, 패, 무는 점수에 따라 자동으로 표시됩니다</p>
            <TextField label="대회 이름" placeholder="대회 이름을 입력하세요" optional full />
            <TextField
              label="스코딧 기록 주소"
              placeholder="스코딧의 경기 주소를 붙여넣으세요"
              optional
              full
            />
            <DisabledSave />
          </div>
        </Panel>
        <Panel title="입력한 경기">
          <TableScroll label="입력한 경기 표">
            <table className="table">
              <thead>
                <tr>
                  <th>날짜</th>
                  <th>결과</th>
                  <th>상대팀</th>
                  <th>점수</th>
                  <th>스코딧</th>
                  <th>
                    <span className="sr-only">관리</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.map((game) => (
                  <tr key={game.id}>
                    <td>{formatMonthDay(game.date)}</td>
                    <td>
                      <OutcomeBadge outcome={game.outcome} />
                    </td>
                    <td className="is-title">{game.opponent}</td>
                    <td className="is-title">
                      {game.score.us} : {game.score.them}
                    </td>
                    <td>{game.scoreditUrl ? "연결됨" : "없음"}</td>
                    <td>
                      <RowActions target={`${game.opponent} 경기`} />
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
