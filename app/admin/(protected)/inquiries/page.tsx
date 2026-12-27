import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { getInquiries } from "@/lib/content/admin";
import { AdminHead, PreviewNotice } from "../admin-ui";
import { InquiryInbox } from "./inquiry-inbox";

export const metadata: Metadata = { title: "문의함" };

export default async function AdminInquiriesPage() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="문의함" />
      <PreviewNotice />
      <InquiryInbox inquiries={await getInquiries()} />
    </>
  );
}
