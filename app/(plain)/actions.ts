"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAccount, requireAccount } from "@/lib/account";
import { loginEnabled, signupEnabled } from "@/lib/features";
import { RESET_COOKIE } from "@/lib/password-reset";
import { PRIVACY_VERSION } from "@/lib/privacy";
import { createClient, isSupabaseConfigured } from "@/lib/supabase";

export type FormState = { message: string } | null;
/** 메일을 보낸 뒤에는 보낸 주소를 돌려줘 "메일을 확인해 주세요" 화면으로 바꾼다. */
export type MailState = { message: string } | { sentTo: string } | null;

const NOT_CONFIGURED = "아직 데이터베이스가 연결되지 않았습니다.";
const RATE_LIMITED = "요청이 많아 잠시 멈췄습니다. 몇 분 뒤에 다시 시도해 주세요.";
const WEAK_PASSWORD = "더 안전한 비밀번호를 정해 주세요. 흔한 비밀번호는 쓸 수 없습니다.";

const SIGN_UP_ERRORS: Record<string, string> = {
  user_already_exists: "가입할 수 없는 이메일입니다. 이미 가입했다면 로그인해 주세요.",
  email_exists: "가입할 수 없는 이메일입니다. 이미 가입했다면 로그인해 주세요.",
  email_address_invalid: "이메일 주소를 다시 확인해 주세요.",
  validation_failed: "이메일 주소를 다시 확인해 주세요.",
  weak_password: WEAK_PASSWORD,
  signup_disabled: "지금은 회원가입을 받지 않습니다.",
  over_request_rate_limit: RATE_LIMITED,
  over_email_send_rate_limit: RATE_LIMITED,
};

/** 가입과 비밀번호 바꾸기가 함께 쓰는 비밀번호 규칙. 문제가 없으면 null */
function checkPassword(password: string, formData: FormData) {
  if (password.length < 10) return "비밀번호는 10자 이상으로 정해 주세요.";
  // 비밀번호 해시(bcrypt)는 72바이트까지만 받는다.
  if (Buffer.byteLength(password) > 72) return "비밀번호가 너무 깁니다. 더 짧게 정해 주세요.";
  if (password !== formData.get("password_confirm")) return "비밀번호 확인이 서로 다릅니다.";
  return null;
}

function checkSignUp(name: string, email: string, password: string, formData: FormData) {
  if (!name || name.length > 50) return "이름을 50자 안으로 적어 주세요.";
  if (!email || email.length > 200) return "이메일 주소를 다시 확인해 주세요.";
  const passwordProblem = checkPassword(password, formData);
  if (passwordProblem) return passwordProblem;
  if (formData.get("consent") !== "on") return "개인정보 수집에 동의해야 가입할 수 있습니다.";
  return null;
}

export async function signUp(_previous: MailState, formData: FormData): Promise<MailState> {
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

/** 비밀번호를 바꾸는 링크를 메일로 보낸다. 전체 순서는 lib/password-reset.ts에 있다. */
export async function requestPasswordReset(
  _previous: MailState,
  formData: FormData,
): Promise<MailState> {
  if (!loginEnabled) return { message: "지금은 비밀번호를 찾을 수 없습니다." };
  if (!isSupabaseConfigured) return { message: NOT_CONFIGURED };
  const email = String(formData.get("email") ?? "").trim();
  if (!email || email.length > 200) return { message: "이메일 주소를 다시 확인해 주세요." };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    // Supabase에 등록된 홈페이지 주소일 때만 여기로 돌아온다. 아니면 정식 홈페이지의 메인으로 간다.
    redirectTo: origin ? `${origin}/auth/reset` : undefined,
  });
  if (error) {
    if (error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit") {
      return { message: RATE_LIMITED };
    }
    if (error.code === "email_address_invalid" || error.code === "validation_failed") {
      return { message: "이메일 주소를 다시 확인해 주세요." };
    }
    console.error("[비밀번호 찾기] 메일 보내기 실패", error.code, error.message);
    return { message: "메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
  // 가입하지 않은 이메일이어도 Supabase는 성공으로 답한다. 그래서 화면에서도 가입 여부가 드러나지 않는다.
  return { sentTo: email };
}

/**
 * 메일의 링크로 들어온 사람의 비밀번호를 바꾼다.
 * 누군가 예전 비밀번호로 들어와 있었을 수 있으므로 모든 기기에서 로그아웃시키고 새로 로그인하게 한다.
 */
export async function resetPassword(_previous: FormState, formData: FormData): Promise<FormState> {
  const account = await getAccount();
  const cookieStore = await cookies();
  if (!account || account.user.id !== cookieStore.get(RESET_COOKIE)?.value) {
    redirect("/forgot-password?notice=expired");
  }

  const password = String(formData.get("password") ?? "");
  const problem = checkPassword(password, formData);
  if (problem) return { message: problem };

  const { supabase } = account;
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") {
      return { message: "지금 쓰는 비밀번호와 다른 비밀번호를 정해 주세요." };
    }
    if (error.code === "weak_password") return { message: WEAK_PASSWORD };
    console.error("[비밀번호 찾기] 비밀번호 저장 실패", error.code, error.message);
    return { message: "비밀번호를 바꾸지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  cookieStore.delete(RESET_COOKIE);
  const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
  // 비밀번호는 이미 바뀌었으므로 멈추지 않는다. 다른 기기의 로그인이 남았을 수 있어 기록만 남긴다.
  if (signOutError) console.error("[비밀번호 찾기] 로그아웃 실패", signOutError.message);
  redirect("/login?notice=password-changed");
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
