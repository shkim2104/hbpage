import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { signupEnabled } from "@/lib/features";
import { SignUpForm } from "./form";

export const metadata: Metadata = { title: "회원가입" };

export default function SignupPage() {
  if (!signupEnabled) notFound();
  return (
    <main id="main" className="auth" tabIndex={-1}>
      <SignUpForm />
    </main>
  );
}
