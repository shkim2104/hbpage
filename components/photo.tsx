import Image from "next/image";
import type { Photo as PhotoData } from "@/lib/content/types";

type PlaceholderKind = "person" | "picture" | "map";

/** 실제 사진이나 지도가 아직 없는 자리에 넣는 그림 */
function Placeholder({ kind }: { kind: PlaceholderKind }) {
  if (kind === "person") {
    return (
      <svg viewBox="0 0 500 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle cx="250" cy="262" r="92" fill="#c2cad6" />
        <path d="M60,640C60,470 140,398 250,398C360,398 440,470 440,640Z" fill="#c2cad6" />
        <path d="M152,250C150,178 196,146 250,146C304,146 350,178 348,250Z" fill="#a9b4c4" />
        <path d="M150,246H392C392,266 372,270 340,268L150,266Z" fill="#97a4b7" />
      </svg>
    );
  }
  if (kind === "map") {
    return (
      <svg viewBox="0 0 628 400" aria-hidden="true">
        <path
          d="M314,120C278,120 254,146 254,178C254,222 314,276 314,276C314,276 374,222 374,178C374,146 350,120 314,120Z"
          fill="#0a3fc4"
        />
        <circle cx="314" cy="178" r="22" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#a9b4c4" strokeWidth="5" strokeLinejoin="round">
        <rect x="150" y="84" width="100" height="76" rx="6" />
        <path d="M152,146L182,116L206,140L222,126L248,150" />
      </g>
      <circle cx="224" cy="106" r="8" fill="#a9b4c4" />
    </svg>
  );
}

/** 크기는 감싸는 쪽의 CSS가 정하고, 사진은 그 칸을 채운다. */
export function Photo(props: {
  photo: PhotoData | null;
  placeholder?: PlaceholderKind;
  caption?: string | null;
  className?: string;
  sizes?: string;
  children?: React.ReactNode;
}) {
  const {
    photo,
    placeholder = "picture",
    caption,
    className = "",
    sizes = "(max-width: 760px) 100vw, 640px",
  } = props;
  return (
    <div className={`photo ${className}`}>
      {photo ? (
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={sizes}
          style={{ objectPosition: photo.position }}
        />
      ) : (
        <Placeholder kind={placeholder} />
      )}
      {caption && <span className="photo__caption">{caption}</span>}
      {props.children}
    </div>
  );
}
