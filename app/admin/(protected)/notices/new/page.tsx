import type { Metadata } from "next";
import Image from "next/image";
import { requireAdmin } from "@/lib/admin";
import {
  AdminHead,
  DisabledSave,
  DropZone,
  EditorField,
  Panel,
  PreviewNotice,
  SelectField,
  Switch,
  TextField,
} from "../../admin-ui";

export const metadata: Metadata = { title: "공지 쓰기" };

export default async function NewNoticePage() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="공지 쓰기">
        <button type="button" className="button button--outline" disabled>
          임시 저장
        </button>
        <DisabledSave>올리기</DisabledSave>
      </AdminHead>
      <PreviewNotice />
      <div className="admin-grid admin-grid--write">
        <Panel>
          <div className="form-grid">
            <SelectField
              label="분류"
              options={["공지", "모집", "경기", "이벤트"]}
              defaultValue="모집"
            />
            <TextField label="올리는 날짜" defaultValue="0000.00.00" />
            <TextField label="제목" defaultValue="신입 부원을 모집합니다" full />
            <EditorField
              label="내용"
              tools={["제목", "굵게", "목록", "링크", "사진", "표"]}
              placeholder="공지 본문을 적는 자리입니다. 글 사이에 사진을 넣을 수 있습니다."
            />
            <div className="field is-full">
              <span className="field__label">대표 사진</span>
              <DropZone title="사진을 끌어다 놓으세요" hint="JPG 또는 PNG 파일" />
            </div>
          </div>
        </Panel>
        <div className="admin-stack">
          <Panel title="메인 배너">
            <p className="line line--first">
              <strong>배너에 표시</strong>
              <Switch label="배너에 표시" checked />
            </p>
            <div className="form-grid">
              <TextField
                label="배너에 보일 날짜"
                defaultValue="모집 기간 00월 00일 ~ 00월 00일"
                full
              />
              <TextField label="배너를 내리는 날" defaultValue="0000.00.00" full />
            </div>
            <h3 className="preview-title">미리보기</h3>
            <div className="banner-preview banner-preview--large">
              <Image src="/images/hero.jpg" alt="" fill sizes="440px" />
              <span className="pill">모집</span>
              <strong>
                신입 부원을
                <br />
                모집합니다
              </strong>
              <p>모집 기간 00월 00일 ~ 00월 00일</p>
            </div>
          </Panel>
          <Panel>
            <p className="line line--first">
              <strong>목록 맨 위 고정</strong>
              <Switch label="목록 맨 위 고정" checked />
            </p>
            <p className="line">
              <strong>지원하기 버튼 넣기</strong>
              <Switch label="지원하기 버튼 넣기" checked />
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
