/**
 * 로그인을 열지 정한다. false이면 상단과 전체 메뉴에서 로그인이 사라지고,
 * /login은 없는 페이지로 나오며 로그인 요청도 받지 않는다. 임원진도 새로 로그인할 수 없다.
 */
export const loginEnabled: boolean = true;

/** 회원가입 화면을 열지 정한다. 가입 기능을 아직 만들지 않아 /signup과 그 링크를 숨긴다. */
export const signupEnabled: boolean = false;
