import { redirect } from "next/navigation";
import { getAccount } from "./account";

/** 임원진이 아니면 로그인 화면으로 보낸다. DB의 RLS가 같은 조건을 한 번 더 확인한다. */
export async function requireAdmin() {
  const account = await getAccount();
  if (!account?.isAdmin) redirect("/login");
  return account;
}
