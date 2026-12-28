"use client";

import { useEffect, useState } from "react";

export type Account = { name: string; isAdmin: boolean };

/**
 * 로그인한 계정 정보. 공개 페이지는 미리 만들어 둔 화면을 그대로 내보내고,
 * 로그인 쿠키가 있는 브라우저에서만 화면이 뜬 뒤에 따로 물어본다.
 * 메뉴를 보여 줄지만 정하며, 실제 권한은 관리자 페이지가 서버에서 확인한다.
 */
export function useAccount() {
  const [account, setAccount] = useState<Account | null>(null);
  useEffect(() => {
    if (!/(?:^|; )sb-[^=]+-auth-token/.test(document.cookie)) return;
    const controller = new AbortController();
    fetch("/api/session", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then(setAccount)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return [account, setAccount] as const;
}
