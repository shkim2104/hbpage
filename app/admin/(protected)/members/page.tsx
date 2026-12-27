import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { getMembers } from "@/lib/content/admin";
import { AdminHead, Panel, PreviewNotice } from "../admin-ui";
import { MemberTable } from "./member-table";

export const metadata: Metadata = { title: "회원과 관리자" };

export default async function AdminMembersPage() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="회원과 관리자" />
      <PreviewNotice />
      <MemberTable members={await getMembers()} />
      <Panel>
        <p>
          스위치를 켜면 그 계정으로 로그인했을 때 홈페이지 위쪽에 &quot;관리자 메뉴&quot;가
          나타납니다. 끄면 바로 사라집니다. 관리자가 한 명도 남지 않게 끌 수는 없습니다.
        </p>
      </Panel>
    </>
  );
}
