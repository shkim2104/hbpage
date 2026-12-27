import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "관리자", template: "%s | 한방스윙스 관리자" },
  robots: { index: false, follow: false },
};

// 로그인한 사람에 따라 달라지므로 미리 만들어 두지 않는다.
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
