import type { Metadata } from "next";
import { readAdminEvents } from "@/lib/admin-events";
import { AdminHead } from "../admin-ui";
import { ScheduleManager } from "./schedule-manager";

export const metadata: Metadata = { title: "경기 일정" };

export default async function AdminSchedulePage() {
  return (
    <>
      <AdminHead title="경기 일정" />
      <ScheduleManager events={await readAdminEvents()} />
    </>
  );
}
