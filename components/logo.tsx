import Image from "next/image";
import Link from "next/link";

/** 상단과 전체 메뉴의 로고. 누르면 메인으로 간다. */
export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="logo logo--mark" href="/" onClick={onClick}>
      <Image src="/images/logo.png" alt="" width={201} height={192} sizes="68px" loading="eager" />
      한방스윙스
    </Link>
  );
}
