import Link from "next/link";
import type { Fact } from "@/lib/content/types";
import { ArrowIcon, ExternalIcon } from "./icons";

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="more-link" href={href}>
      {children}
      <ArrowIcon />
    </Link>
  );
}

/** 바깥 사이트 링크. 주소가 아직 없으면 링크 대신 준비 중이라고 알린다. */
export function ExternalLink({ href, label }: { href: string | null; label: string }) {
  if (!href) return <span className="more-link more-link--pending">{label} 준비 중</span>;
  return (
    <a className="more-link" href={href} target="_blank" rel="noopener noreferrer">
      {label}
      <ExternalIcon />
      <span className="sr-only">새 창</span>
    </a>
  );
}

export function CategoryTag({ children }: { children: string }) {
  return <span className={`tag ${children === "이벤트" ? "tag--event" : ""}`}>{children}</span>;
}

export function OutcomeBadge({ outcome }: { outcome: string }) {
  return <span className={`outcome ${outcome === "승" ? "outcome--win" : ""}`}>{outcome}</span>;
}

export function FactGrid({ facts, className = "" }: { facts: Fact[]; className?: string }) {
  return (
    <dl className={`fact-grid ${className}`}>
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RequiredMark() {
  return (
    <>
      <span className="required" aria-hidden="true">
        *
      </span>
      <span className="sr-only">필수</span>
    </>
  );
}
