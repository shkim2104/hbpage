import Link from "next/link";
import { displayName, requireAdmin } from "@/lib/admin";
import { getInquiries } from "@/lib/content/admin";
import { signOut } from "../actions";
import "../admin.css";
import { AdminNav } from "./admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await requireAdmin();
  const [applications, inquiries] = await Promise.all([
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "received"),
    getInquiries(),
  ]);
  return (
    <div className="admin">
      <AdminNav
        counts={{
          "/admin/recruitments": applications.count ?? 0,
          "/admin/inquiries": inquiries.filter((inquiry) => !inquiry.answered).length,
        }}
      />
      <div className="admin__content">
        <div className="admin__top">
          <Link href="/">홈페이지 보기</Link>
          <span>{displayName(user)} 님</span>
          <form action={signOut}>
            <button>로그아웃</button>
          </form>
        </div>
        <main id="main">{children}</main>
      </div>
    </div>
  );
}
