import { SiteShell } from "@/components/site-shell";

/** 상단 이미지가 없는 화면 */
export default function PlainLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell solidHeader>{children}</SiteShell>;
}
