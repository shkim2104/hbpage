import type { Metadata } from "next";
import { readAdminEvents } from "@/lib/admin-events";
import { AdminHead } from "../admin-ui";
import { ResultManager } from "./result-manager";

export const metadata: Metadata = { title: "경기 결과" };

export default async function AdminResultsPage({ searchParams }: PageProps<"/admin/results">) {
  const [events, { game }] = await Promise.all([readAdminEvents(), searchParams]);
  return (
    <>
      <AdminHead title="경기 결과" />
      <ResultManager
        // 다른 경기의 "결과 입력"을 누르고 들어오면 고른 경기를 새로 받게 한다.
        key={String(game)}
        games={events.filter((event) => event.kind === "경기")}
        initialId={Number(game) || null}
      />
    </>
  );
}
