import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { toKstInput, type Recruitment } from "@/lib/recruitment";
import { AdminHead } from "../../../admin-ui";
import { RecruitmentForm } from "../../form";

export const metadata: Metadata = { title: "모집 수정" };

export default async function EditRecruitmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("recruitments")
    .select("*")
    .eq("id", id)
    .maybeSingle<Recruitment>();
  if (!data) notFound();
  return (
    <>
      <AdminHead title="모집 수정" />
      <RecruitmentForm
        id={data.id}
        initial={{
          title: data.title,
          description: data.description,
          opensAt: toKstInput(data.opens_at),
          closesAt: toKstInput(data.closes_at),
          retentionDays: data.retention_days,
          isPublished: data.is_published,
          questions: data.questions,
        }}
      />
    </>
  );
}
