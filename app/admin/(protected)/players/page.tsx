import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { getPlayers } from "@/lib/content";
import { AdminHead, DisabledSave, PreviewNotice } from "../admin-ui";
import { PlayerEditor } from "./player-editor";

export const metadata: Metadata = { title: "선수단" };

export default async function AdminPlayersPage() {
  await requireAdmin();
  return (
    <>
      <AdminHead title="선수단">
        <DisabledSave>선수 추가</DisabledSave>
      </AdminHead>
      <PreviewNotice />
      <PlayerEditor players={await getPlayers()} />
    </>
  );
}
