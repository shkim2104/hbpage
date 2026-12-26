import { requireAdmin } from "@/lib/admin";
import { toCsv } from "@/lib/csv";
import type { Application } from "@/lib/recruitment";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .eq("recruitment_id", id)
    .order("created_at")
    .returns<Application[]>();
  if (error) return new Response("파일을 만들지 못했습니다.", { status: 500 });
  return new Response(toCsv(data), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="applications.csv"; filename*=UTF-8''${encodeURIComponent("지원서.csv")}`,
      "Cache-Control": "no-store",
    },
  });
}
