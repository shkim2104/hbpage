import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/account";
import { RESET_COOKIE } from "@/lib/password-reset";
import { ResetPasswordForm } from "./form";

export const metadata: Metadata = { title: "새 비밀번호 정하기" };

/** 메일의 링크로 들어온 사람만 볼 수 있다. 저장할 때 resetPassword()가 같은 조건을 다시 확인한다. */
export default async function ResetPasswordPage() {
  const account = await getAccount();
  const resetUserId = (await cookies()).get(RESET_COOKIE)?.value;
  if (!account || account.user.id !== resetUserId) redirect("/forgot-password?notice=expired");

  return (
    <main id="main" className="auth" tabIndex={-1}>
      <h1>새 비밀번호</h1>
      <p className="auth__lead">{account.user.email} 계정에서 쓸 비밀번호를 정해 주세요</p>
      <ResetPasswordForm email={account.user.email ?? ""} />
    </main>
  );
}
