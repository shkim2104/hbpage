"use client";

import { useState, useTransition } from "react";
import type { FormState } from "../actions";

/**
 * 관리자 화면에서 서버 함수를 부르는 공통 순서.
 *
 *   run(서버 함수, 성공했을 때 할 일)
 *     1. 앞의 안내를 지우고 pending을 켠다. 화면은 pending 동안 단추를 잠가 두 요청이 겹치지 않게 한다.
 *     2. 서버 함수가 안내 문장을 돌려주면(실패) message에 담고, null이면(성공) 할 일을 한다.
 *     3. 서버 함수가 revalidatePath를 부르므로 새 목록은 서버가 함께 내려보낸다.
 */
export function useSave() {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<FormState>, onDone?: () => void) => {
    setMessage("");
    startTransition(async () => {
      const result = await action();
      if (result) setMessage(result.message);
      else onDone?.();
    });
  };
  return { message, pending, run };
}
