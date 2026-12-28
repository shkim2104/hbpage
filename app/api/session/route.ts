import { getAccount } from "@/lib/account";

export const dynamic = "force-dynamic";

/** 상단에 이름과 메뉴를 보여 주기 위한 정보. 로그인하지 않았으면 null */
export async function GET() {
  const account = await getAccount();
  return Response.json(account && { name: account.name, isAdmin: account.isAdmin }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
