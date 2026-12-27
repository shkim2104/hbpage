import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { SubPage } from "@/components/sub-page";
import { getFaqs } from "@/lib/content";
import { FaqList } from "./faq-list";

export const metadata: Metadata = { title: "자주 묻는 질문" };

export default async function FaqPage() {
  return (
    <SubPage href="/info/faq">
      <FaqList faqs={await getFaqs()} />
      <div className="help-box">
        <div>
          <strong>찾는 답이 없으신가요?</strong>
          <p>문의를 남겨주시면 임원진이 답해 드립니다</p>
        </div>
        <Link className="button" href="/info/contact">
          문의하기
          <ArrowIcon />
        </Link>
      </div>
    </SubPage>
  );
}
