import { RecruitmentForm } from "../form";

export default function NewRecruitmentPage() {
  return (
    <>
      <h1>새 모집 만들기</h1>
      <RecruitmentForm
        id={null}
        initial={{
          title: "",
          description: "",
          opensAt: "",
          closesAt: "",
          retentionDays: 90,
          isPublished: false,
          questions: [
            { id: "major", label: "학부와 학년", type: "short", required: true, options: [] },
            { id: "motivation", label: "지원 동기", type: "long", required: true, options: [] },
            {
              id: "experience",
              label: "야구 경험",
              type: "select",
              required: true,
              options: ["처음입니다", "취미로 해 봤습니다", "선수 경험이 있습니다"],
            },
          ],
        }}
      />
    </>
  );
}
