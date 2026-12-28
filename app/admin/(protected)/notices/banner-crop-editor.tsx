"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  bannerImageStyle,
  croppedImage,
  DEFAULT_CROP,
  MAX_ZOOM,
  MIN_ZOOM,
  type BannerCrop,
  type Crop,
} from "@/lib/banner-crop";
import type { Banner, NoticeCategory } from "@/lib/content/types";

/** 미리보기 틀의 가로세로 비율. pages.css의 .banner 높이(PC 780px, 휴대폰 600px)에 맞춘 값이다. */
const VIEWS = [
  { key: "pc", label: "PC", ratio: 1440 / 780 },
  { key: "mobile", label: "휴대폰", ratio: 390 / 600 },
] as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * 메인 배너 미리보기. 올린 사진이 있으면 PC와 휴대폰에서 보일 크기와 위치를 맞춘다.
 *
 * 맞추는 방법은 세 가지이고 같은 값을 바꾼다: 미리보기를 끌거나, 막대를 움직이거나, 숫자를 적는다.
 * 값은 공지 쓰기 화면(notice-form.tsx)이 들고 있다가 저장할 때 함께 보낸다.
 */
export function BannerCropEditor(props: {
  /** 올린 사진의 주소. 없으면 분류별 기본 사진을 보여 주고 조절 막대는 감춘다. */
  photoUrl: string | null;
  defaultImage: Banner["image"];
  crop: BannerCrop;
  onChange: (crop: BannerCrop) => void;
  category: NoticeCategory;
  title: string;
  text: string;
}) {
  const { photoUrl, crop, onChange } = props;
  // 사진의 가로/세로. 어느 쪽으로 움직일 수 있는지 계산하는 데 쓰며, 사진이 열린 뒤에 알 수 있다.
  const [photoRatio, setPhotoRatio] = useState<number | null>(null);
  const image = photoUrl ? croppedImage(photoUrl, crop) : props.defaultImage;

  return (
    <div className="crop-editor">
      {VIEWS.map(({ key, label, ratio }) => (
        <CropView
          key={key}
          view={key}
          label={label}
          frameRatio={ratio}
          photoRatio={photoUrl ? photoRatio : null}
          value={crop[key]}
          onChange={(value) => onChange({ ...crop, [key]: value })}
        >
          <div className="crop-frame__image" style={bannerImageStyle(image)}>
            <Image
              src={image.src}
              alt=""
              fill
              sizes="440px"
              unoptimized={photoUrl !== null}
              draggable={false}
              onLoad={({ currentTarget: img }) =>
                setPhotoRatio(img.naturalWidth / img.naturalHeight)
              }
            />
          </div>
          <div className="crop-frame__text">
            <span className="pill">{props.category}</span>
            <strong>{props.title || "제목"}</strong>
            <p>{props.text}</p>
          </div>
        </CropView>
      ))}
      {photoUrl && (
        <>
          <p className="panel__note">
            미리보기를 끌어서 위치를 옮길 수 있습니다. 화면 너비에 따라 가장자리는 조금 다르게
            보입니다.
          </p>
          <button
            type="button"
            className="button button--outline"
            onClick={() => onChange(DEFAULT_CROP)}
          >
            처음 크기와 위치로
          </button>
        </>
      )}
    </div>
  );
}

function CropView({
  view,
  label,
  frameRatio,
  photoRatio,
  value,
  onChange,
  children,
}: {
  view: keyof BannerCrop;
  label: string;
  frameRatio: number;
  /** null이면 맞출 사진이 없거나 아직 열리지 않았다. */
  photoRatio: number | null;
  value: Crop;
  onChange: (value: Crop) => void;
  children: React.ReactNode;
}) {
  // 끌기 시작한 자리와 그때의 값. 매번 시작점에서 다시 계산해 반올림 오차가 쌓이지 않게 한다.
  const drag = useRef<{ clientX: number; clientY: number; from: Crop } | null>(null);

  // 틀을 1로 봤을 때 사진이 넘치는 길이. 0이면 그 방향으로는 움직일 자리가 없다.
  const ratio = photoRatio ?? frameRatio;
  const zoom = value.zoom / 100;
  const spareX = Math.max(1, ratio / frameRatio) * zoom - 1;
  const spareY = Math.max(1, frameRatio / ratio) * zoom - 1;
  const canMoveX = spareX > 0.005;
  const canMoveY = spareY > 0.005;

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    const { width, height } = event.currentTarget.getBoundingClientRect();
    // 사진을 오른쪽으로 끌면 사진의 왼쪽이 보이므로 %는 줄어든다.
    const shift = (from: number, moved: number, spare: number) =>
      Math.round(clamp(from - (moved / spare) * 100, 0, 100));
    onChange({
      ...start.from,
      x: canMoveX
        ? shift(start.from.x, (event.clientX - start.clientX) / width, spareX)
        : start.from.x,
      y: canMoveY
        ? shift(start.from.y, (event.clientY - start.clientY) / height, spareY)
        : start.from.y,
    });
  };

  const sliders = [
    { key: "zoom", label: "크기", min: MIN_ZOOM, max: MAX_ZOOM, disabled: false },
    { key: "x", label: "좌우", min: 0, max: 100, disabled: !canMoveX },
    { key: "y", label: "위아래", min: 0, max: 100, disabled: !canMoveY },
  ] as const;

  return (
    <section className={`crop-view crop-view--${view}`} aria-label={`${label} 배너 미리보기`}>
      <h4>{label}</h4>
      <div
        className={`crop-frame ${photoRatio ? "is-movable" : ""}`}
        style={{ aspectRatio: frameRatio }}
        onPointerDown={(event) => {
          if (!photoRatio || event.button !== 0) return;
          // 손가락이나 마우스가 틀 밖으로 나가도 끌기가 이어지게 붙잡는다.
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { clientX: event.clientX, clientY: event.clientY, from: value };
        }}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        {children}
      </div>
      {photoRatio && (
        <div className="crop-view__sliders">
          {sliders.map((slider) => (
            <div key={slider.key} className="crop-slider">
              <span aria-hidden="true">{slider.label}</span>
              <input
                type="range"
                aria-label={`${label} ${slider.label}`}
                min={slider.min}
                max={slider.max}
                value={value[slider.key]}
                disabled={slider.disabled}
                onChange={(event) =>
                  onChange({ ...value, [slider.key]: Number(event.target.value) })
                }
              />
              <NumberInput
                label={`${label} ${slider.label}`}
                min={slider.min}
                max={slider.max}
                value={value[slider.key]}
                disabled={slider.disabled}
                onChange={(next) => onChange({ ...value, [slider.key]: next })}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * 막대 옆의 숫자칸. 양옆의 빼기와 더하기 단추는 누를 때마다 1씩 바꾼다.
 *
 * 150을 적으려면 1, 15를 거치는데, 그때마다 범위(100~200)에 맞추면 숫자를 적을 수 없다.
 * 그래서 적는 동안의 글자는 draft에 따로 두고, 범위 안의 숫자가 되면 바로 사진에 반영한다.
 * 칸을 떠나거나 Enter를 누르면 범위를 벗어난 숫자는 가장 가까운 값으로 고치고, 빈칸은 원래 값으로 돌린다.
 */
function NumberInput(props: {
  label: string;
  min: number;
  max: number;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  const { min, max, value, onChange } = props;
  /** null이면 적는 중이 아니므로 실제 값을 보여 준다. */
  const [draft, setDraft] = useState<string | null>(null);

  const finish = () => {
    if (draft !== null && draft !== "") onChange(clamp(Math.round(Number(draft)), min, max));
    setDraft(null);
  };

  return (
    <span className={`crop-number ${props.disabled ? "is-disabled" : ""}`}>
      <button
        type="button"
        aria-label={`${props.label} 줄이기`}
        disabled={props.disabled || value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <input
        type="number"
        aria-label={`${props.label} 숫자`}
        min={min}
        max={max}
        value={draft ?? value}
        disabled={props.disabled}
        onChange={(event) => {
          const text = event.target.value;
          const next = Number(text);
          setDraft(text);
          if (text !== "" && Number.isInteger(next) && next >= min && next <= max) onChange(next);
        }}
        onBlur={finish}
        onKeyDown={(event) => event.key === "Enter" && finish()}
      />
      <button
        type="button"
        aria-label={`${props.label} 늘리기`}
        disabled={props.disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </span>
  );
}
