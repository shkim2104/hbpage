import type { Metadata } from "next";
import { SubPage } from "@/components/sub-page";
import { getPlayers } from "@/lib/content";
import { PlayerList } from "./player-list";

export const metadata: Metadata = { title: "선수 소개" };

export default async function PlayerPage() {
  return (
    <SubPage href="/team/player">
      <PlayerList players={await getPlayers()} />
    </SubPage>
  );
}
