import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { getGallery } from "@/lib/content";
import {
  AdminHead,
  DisabledSave,
  DropZone,
  Panel,
  PreviewNotice,
  SelectField,
  TextField,
} from "../admin-ui";
import { GalleryPicker } from "./gallery-picker";

export const metadata: Metadata = { title: "갤러리" };

const CATEGORIES = ["정기 모임", "평일 연습", "총회", "경기"];

export default async function AdminGalleryPage() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="갤러리">
        <button type="button" className="button button--outline" disabled>
          선택한 사진 삭제
        </button>
        <DisabledSave>사진 올리기</DisabledSave>
      </AdminHead>
      <PreviewNotice />
      <Panel>
        <div className="upload">
          <DropZone title="사진을 여러 장 끌어다 놓으세요" hint="JPG 또는 PNG 파일" />
          <div className="form-grid">
            <SelectField label="분류" options={CATEGORIES} full />
            <TextField label="촬영 날짜" placeholder="0000.00.00" full />
          </div>
        </div>
      </Panel>
      <GalleryPicker photos={await getGallery()} categories={CATEGORIES} />
    </>
  );
}
