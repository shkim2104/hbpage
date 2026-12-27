import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { getEditablePages } from "@/lib/content/admin";
import { AdminHead, DisabledSave, PreviewNotice } from "../admin-ui";
import { PageEditor } from "./page-editor";

export const metadata: Metadata = { title: "페이지 내용" };

export default async function AdminPagesPage() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="페이지 내용">
        <button type="button" className="button button--outline" disabled>
          미리보기
        </button>
        <DisabledSave />
      </AdminHead>
      <PreviewNotice />
      <PageEditor pages={await getEditablePages()} />
    </>
  );
}
