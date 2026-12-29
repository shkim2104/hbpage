/**
 * 비밀번호 찾기에서 함께 쓰는 값.
 *
 * 전체 순서
 *   1. /forgot-password에서 이메일을 적으면 requestPasswordReset()이 Supabase에 메일을 부탁한다.
 *      이때 이 브라우저에 짝이 되는 열쇠(PKCE 쿠키)가 저장된다.
 *   2. 메일의 링크를 누르면 Supabase가 확인한 뒤 /auth/reset?code=…으로 보낸다.
 *   3. app/auth/reset/route.ts가 code와 열쇠를 맞춰 로그인시키고, 아래 쿠키를 심어 /reset-password로 보낸다.
 *   4. resetPassword()가 쿠키를 확인하고 새 비밀번호를 저장한 뒤, 모든 기기에서 로그아웃시킨다.
 *
 * 문제가 생기면
 *   - 메일이 오지 않는다: 스팸함, Supabase의 Authentication > Logs, SMTP 설정 순서로 본다.
 *   - 링크를 눌렀는데 메인 화면이 열린다: Supabase의 Site URL과 Redirect URLs에 그 주소가 없다.
 *     localhost에서 보낸 메일이 그렇다. 정식 홈페이지에서 시험해야 한다.
 *   - "[비밀번호 찾기]"로 시작하는 Vercel 로그에 자세한 원인이 남는다.
 */

/**
 * 메일 링크로 들어왔다는 표시. 값은 그 회원의 id다.
 * 이것이 없으면 로그인된 채 두고 간 기기에서 화면 주소만 열어 비밀번호를 바꿀 수 있다.
 */
export const RESET_COOKIE = "password-reset";

/** 링크를 누른 뒤 새 비밀번호를 정할 수 있는 시간(초) */
export const RESET_COOKIE_SECONDS = 15 * 60;
