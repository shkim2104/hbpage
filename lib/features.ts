/**
 * 로그인과 회원가입을 열지 정한다. false이면 상단과 전체 메뉴에서 로그인이 사라지고,
 * /login과 /signup은 없는 페이지로 나오며 로그인 요청도 받지 않는다.
 * 그동안은 임원진도 새로 로그인할 수 없으므로 모집을 만들기 전에 true로 바꾼다.
 */
export const loginEnabled: boolean = false;
