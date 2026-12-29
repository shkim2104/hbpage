import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loginEnabled } from "@/lib/features";
import { ForgotPasswordForm } from "./form";

export const metadata: Metadata = { title: "비밀번호 찾기" };

/** 메일의 링크가 통하지 않아 돌아왔을 때 보여 줄 안내(app/auth/reset, resetPassword) */
const NOTICES = new Map([
  ["expired", "링크가 만료되었거나 이미 사용되었습니다. 메일을 다시 받아 주세요."],
  [
    "other-browser",
    "링크를 확인하지 못했습니다. 이 브라우저에서 메일을 다시 받고, 새 링크도 여기서 열어 주세요.",
  ],
]);

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  if (!loginEnabled) notFound();
  return (
    <main id="main" className="auth" tabIndex={-1}>
      <ForgotPasswordForm notice={NOTICES.get(String((await searchParams).notice))} />
    </main>
  );
}
