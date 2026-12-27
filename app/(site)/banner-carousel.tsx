"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "@/components/icons";
import type { BannerSlide } from "@/lib/content/types";

const INTERVAL = 6000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function BannerCarousel({ slides }: { slides: BannerSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // 서버에서는 알 수 없으므로 움직이지 않는 쪽으로 시작한다.
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
  const canPlay = !reducedMotion && slides.length > 1;
  const playing = canPlay && !paused;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex((index + 1) % slides.length), INTERVAL);
    return () => clearTimeout(timer);
  }, [index, playing, slides.length]);

  if (slides.length === 0) return <div className="banner banner--empty" />;
  const slide = slides[index];
  const move = (step: number) => setIndex((index + step + slides.length) % slides.length);

  return (
    <section aria-roledescription="캐러셀" aria-label="메인 배너">
      <div className="banner on-dark">
        {slides.map(({ noticeId, image }, i) => (
          <div
            key={noticeId}
            className={`banner__image ${i === index ? "is-shown" : ""}`}
            style={
              {
                "--position": image.position,
                "--mobile-position": image.mobilePosition,
                "--scale": image.scale ?? 1,
              } as React.CSSProperties
            }
          >
            <Image
              src={image.src}
              alt=""
              fill
              sizes="(max-width: 760px) 200vw, 110vw"
              preload={i === 0}
            />
          </div>
        ))}
        <div className="container banner__content">
          <div key={slide.noticeId} className="banner__text" aria-live={playing ? "off" : "polite"}>
            <span className="pill">{slide.category}</span>
            <h2>{slide.title}</h2>
            <p>{slide.period}</p>
          </div>
          <div className="banner__controls">
            {/* 링크 영역이 배너 전체를 덮어서 배너 어디를 눌러도 공지로 간다. */}
            <Link className="banner__link" href={`/notice/${slide.noticeId}`}>
              자세히 보기
              <ArrowIcon />
            </Link>
            <div className="banner__stepper">
              <button type="button" aria-label="이전 배너" onClick={() => move(-1)}>
                <ChevronLeftIcon />
              </button>
              <span aria-label={`${slides.length}개 중 ${index + 1}번째`} role="img">
                {index + 1} <small>/ {slides.length}</small>
              </span>
              <button type="button" aria-label="다음 배너" onClick={() => move(1)}>
                <ChevronRightIcon />
              </button>
            </div>
            {canPlay && (
              <button
                type="button"
                className="banner__toggle"
                aria-label={playing ? "자동 넘김 멈추기" : "자동 넘김 시작"}
                onClick={() => setPaused(playing)}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="banner-tabs">
        <div className="container">
          {slides.map((item, i) => (
            <button
              key={item.noticeId}
              type="button"
              aria-current={i === index ? "true" : undefined}
              onClick={() => setIndex(i)}
            >
              <small>{item.category}</small>
              <strong>{item.tabTitle}</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
