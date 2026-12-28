"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireAccount } from "@/lib/account";
import { loginEnabled, signupEnabled } from "@/lib/features";
import { PRIVACY_VERSION } from "@/lib/privacy";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";

export type FormState = { message: string } | null;
export type SignUpState = { message: string } | { sentTo: string } | null;

const NOT_CONFIGURED = "아직 데이터베이스가 연결되지 않았습니다.";
const RATE_LIMITED = "요청이 많아 잠시 멈췄습니다. 몇 분 뒤에 다시 시도해 주세요.";

const SIGN_UP_ERRORS: Record<string, string> = {
  user_already_exists: "가입할 수 없는 이메일입니다. 이미 가입했다면 로그인해 주세요.",
  email_exists: "가입할 수 없는 이메일입니다. 이미 가입했다면 로그인해 주세요.",
  email_address_invalid: "이메일 주소를 다시 확인해 주세요.",
  validation_failed: "이메일 주소를 다시 확인해 주세요.",
  weak_password: "더 안전한 비밀번호를 정해 주세요. 흔한 비밀번호는 쓸 수 없습니다.",
  signup_disabled: "지금은 회원가입을 받지 않습니다.",
  over_request_rate_limit: RATE_LIMITED,
  over_email_send_rate_limit: RATE_LIMITED,
};

function checkSignUp(name: string, email: string, password: string, formData: FormData) {
  if (!name || name.length > 50) return "이름을 50자 안으로 적어 주세요.";
  if (!email || email.length > 200) return "이메일 주소를 다시 확인해 주세요.";
  if (password.length < 10) return "비밀번호는 10자 이상으로 정해 주세요.";
  // 비밀번호 해시(bcrypt)는 72바이트까지만 받는다.
  if (Buffer.byteLength(password) > 72) return "비밀번호가 너무 깁니다. 더 짧게 정해 주세요.";
  if (password !== formData.get("password_confirm")) return "비밀번호 확인이 서로 다릅니다.";
  if (formData.get("consent") !== "on") return "개인정보 수집에 동의해야 가입할 수 있습니다.";
  return null;
}

export async function signUp(_previous: SignUpState, formData: FormData): Promise<SignUpState> {
  if (!signupEnabled) return { message: "지금은 회원가입을 받지 않습니다." };
  if (!isSupabaseConfigured) return { message: NOT_CONFIGURED };
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const problem = checkSignUp(name, email, password, formData);
  if (problem) return { message: problem };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // DB의 create_member()가 이 값으로 회원 정보를 만든다.
      data: { name, privacy_version: PRIVACY_VERSION },
      // Supabase의 Redirect URLs에 등록된 주소로만 보내 준다.
      emailRedirectTo: origin ? `${origin}/auth/confirm` : undefined,
    },
  });
  if (error) {
    const known = SIGN_UP_ERRORS[error.code ?? ""];
    if (!known) console.error("회원가입 실패", error.code, error.message);
    return { message: known ?? "가입하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  // 메일 확인을 켜 두면 세션이 없다. 이미 가입한 이메일이어도 같은 안내가 나와 가입 여부가 드러나지 않는다.
  if (!data.session) return { sentTo: email };
  redirect("/");
}

export async function signIn(_previous: FormState, formData: FormData): Promise<FormState> {
  if (!loginEnabled) return { message: "지금은 로그인할 수 없습니다." };
  if (!isSupabaseConfigured) return { message: NOT_CONFIGURED };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (error) {
    if (error.code === "invalid_credentials") {
      return { message: "이메일 또는 비밀번호가 맞지 않습니다." };
    }
    if (error.code === "email_not_confirmed") {
      return { message: "메일로 보낸 확인 링크를 먼저 눌러 주세요." };
    }
    if (error.code === "over_request_rate_limit") return { message: RATE_LIMITED };
    console.error("로그인 실패", error.code, error.message);
    return { message: "로그인하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  const { data: admin } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  redirect(admin ? "/admin" : "/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}

/** 회원 탈퇴. 로그인된 채 두고 간 기기에서 지우지 못하도록 비밀번호를 다시 확인한다. */
export async function deleteAccount(_previous: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user, isAdmin } = await requireAccount();
  if (isAdmin) return { message: "관리자는 관리자 권한을 내려놓은 뒤에 탈퇴할 수 있습니다." };

  const { error: passwordError } = await supabase.auth.signInWithPassword({
    email: user.email ?? "",
    password: String(formData.get("password") ?? ""),
  });
  if (passwordError) {
    if (passwordError.code === "invalid_credentials") {
      return { message: "비밀번호가 맞지 않습니다." };
    }
    console.error("탈퇴 전 비밀번호 확인 실패", passwordError.code, passwordError.message);
    return { message: "비밀번호를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    console.error("회원 탈퇴 실패", error.code, error.message);
    return { message: "탈퇴하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  // 계정이 이미 없으므로 이 브라우저의 로그인 쿠키만 지운다.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
