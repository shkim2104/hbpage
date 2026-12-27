import { getAdminAccount } from "@/lib/admin";

export const dynamic = "force-dynamic";

/** 상단에 "관리자 메뉴"를 보여 줄지 알려 준다. 관리자가 아니면 null */
export async function GET() {
  return Response.json(await getAdminAccount(), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
