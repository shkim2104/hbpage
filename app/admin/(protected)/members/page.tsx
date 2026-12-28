import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { toKstInput } from "@/lib/recruitment";
import { AdminHead, Panel } from "../admin-ui";
import { MemberTable, type Member } from "./member-table";

export const metadata: Metadata = { title: "회원과 관리자" };

type MemberRow = {
  user_id: string;
  name: string | null;
  email: string | null;
  joined_at: string;
  last_login_at: string | null;
  is_admin: boolean;
};

const toDate = (iso: string | null) => iso && toKstInput(iso).slice(0, 10);

export default async function AdminMembersPage() {
  const { supabase, user } = await requireAdmin();
  const { data, error } = await supabase.rpc("list_members");
  if (error) throw new Error(`회원 목록 조회 실패: ${error.message}`);
  const members = (data as MemberRow[]).map((row): Member => ({
    id: row.user_id,
    // Supabase 화면에서 직접 만든 계정에는 이름이 없다.
    name: row.name ?? "이름 없음",
    email: row.email ?? "",
    joinedAt: toDate(row.joined_at) ?? "",
    lastLoginAt: toDate(row.last_login_at),
    isAdmin: row.is_admin,
    isMe: row.user_id === user.id,
  }));
  return (
    <>
      <AdminHead title="회원과 관리자" />
      <MemberTable members={members} />
      <Panel>
        <p>
          스위치를 켜면 바로 저장되고, 그 회원의 홈페이지 위쪽에 &quot;관리자 메뉴&quot;가
          나타납니다. 관리자는 지원서와 회원 목록의 개인정보를 볼 수 있으니 필요한 사람만 등록해
          주세요. 끄면 권한이 바로 사라집니다. 마지막 관리자는 끌 수 없습니다.
        </p>
      </Panel>
    </>
  );
}
