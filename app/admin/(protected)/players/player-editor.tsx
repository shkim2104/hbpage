"use client";

import { useRef, useState } from "react";
import { ALL, EmptyMessage, FilterBar } from "@/components/list-controls";
import { Photo } from "@/components/photo";
import { POSITIONS } from "@/lib/content/types";
import { PLAYER_PHOTO_POSITION, type PlayerRow } from "@/lib/player";
import { AdminHead, FormError, LiveSwitch, Panel, SelectField, TextField } from "../admin-ui";
import { PhotoDropZone, usePhoto } from "../photo-picker";
import { useSave } from "../use-save";
import { deletePlayer, savePlayer } from "./actions";

type EditablePlayer = PlayerRow & { photoUrl: string | null };

/** 선수 사진은 화면에서 작게 나오므로 공지 사진보다 더 줄여 저장 공간을 아낀다. */
const PHOTO_MAX_EDGE = 1000;

/**
 * 왼쪽에서 선수를 고르면 오른쪽에 그 선수의 정보가 나온다. 고르지 않았으면 새 선수를 추가하는 칸이다.
 *
 * 입력칸은 key가 바뀔 때마다 새로 만들어진다.
 *   수정: key가 저장된 내용이라, 저장해서 내용이 바뀌면 새 내용으로 다시 채워진다.
 *   추가: 저장할 때마다 round가 늘어 빈 칸으로 돌아간다.
 */
export function PlayerEditor({ players }: { players: EditablePlayer[] }) {
  const [position, setPosition] = useState(ALL);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const [done, setDone] = useState("");
  const { message, pending, run } = useSave();
  const formRef = useRef<HTMLDivElement>(null);

  const selected = players.find(({ id }) => id === selectedId) ?? null;
  const shown = players.filter((player) => position === ALL || player.position === position);

  const select = (id: number | null) => {
    setSelectedId(id);
    setDone("");
    // 좁은 화면에서는 입력칸이 목록 아래에 있으므로 보이는 곳까지 내려 준다.
    const form = formRef.current;
    if (form && form.getBoundingClientRect().top > window.innerHeight * 0.7) form.scrollIntoView();
  };

  return (
    <>
      <AdminHead title="선수단">
        <button
          type="button"
          className="button"
          disabled={pending || !selected}
          onClick={() => select(null)}
        >
          선수 추가
        </button>
      </AdminHead>
      <div className="admin-grid admin-grid--detail">
        <div>
          <FilterBar label="포지션" options={POSITIONS} value={position} onChange={setPosition} />
          {shown.length === 0 && (
            <EmptyMessage>
              {players.length === 0 ? "아직 등록한 선수가 없습니다" : "이 포지션의 선수가 없습니다"}
            </EmptyMessage>
          )}
          <ul className="pick-cards">
            {shown.map((player) => (
              <li key={player.id}>
                <button
                  type="button"
                  className="pick-card"
                  aria-pressed={player.id === selectedId}
                  disabled={pending}
                  onClick={() => select(player.id)}
                >
                  <Photo
                    photo={
                      player.photoUrl
                        ? { src: player.photoUrl, alt: "", position: PLAYER_PHOTO_POSITION }
                        : null
                    }
                    placeholder="person"
                    sizes="200px"
                  />
                  <span className="pick-card__text">
                    <strong>
                      {player.number} {player.name}
                    </strong>
                    {player.position}
                    {!player.is_visible && ", 숨김"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div ref={formRef}>
          <Panel title={selected ? "선수 정보 수정" : "선수 추가"}>
            <PlayerForm
              key={selected ? JSON.stringify(selected) : `new-${round}`}
              player={selected}
              pending={pending}
              onSubmit={(formData) => {
                setDone("");
                run(
                  () => savePlayer(selected?.id ?? null, formData),
                  () => {
                    setDone("저장했습니다");
                    if (!selected) setRound((count) => count + 1);
                  },
                );
              }}
              onDelete={() => {
                if (!selected) return;
                if (confirm(`"${selected.name}" 선수를 지울까요?\n되돌릴 수 없습니다.`)) {
                  run(
                    () => deletePlayer(selected.id),
                    () => select(null),
                  );
                }
              }}
            />
            <div className="form-result">
              <FormError>{message}</FormError>
              <p role="status">{done}</p>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}

function PlayerForm(props: {
  player: EditablePlayer | null;
  pending: boolean;
  onSubmit: (formData: FormData) => void;
  onDelete: () => void;
}) {
  const { player, pending } = props;
  const [isVisible, setIsVisible] = useState(player?.is_visible ?? true);
  const photo = usePhoto({ savedUrl: player?.photoUrl ?? null, maxEdge: PHOTO_MAX_EDGE });
  return (
    <form
      onSubmit={(event) => {
        // action 속성을 쓰면 저장에 실패했을 때 적은 내용이 지워지므로 직접 보낸다.
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        photo.appendTo(formData);
        props.onSubmit(formData);
      }}
    >
      {photo.url ? (
        <div className="photo edit-photo">
          {/* 아직 올리지 않은 임시 주소도 보여 줘야 해서 next/image를 쓰지 않는다. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt="고른 선수 사진"
            style={{ objectPosition: PLAYER_PHOTO_POSITION }}
          />
        </div>
      ) : (
        <Photo className="edit-photo" photo={null} placeholder="person" />
      )}
      <PhotoDropZone
        title={photo.working ? "사진을 줄이는 중" : photo.url ? "사진 바꾸기" : "사진 넣기"}
        hint="누르거나 JPG, PNG 파일을 끌어다 놓으세요"
        disabled={photo.working || pending}
        onFiles={(files) => photo.pick(files[0])}
      />
      <FormError>{photo.error}</FormError>
      <div className="form-grid">
        {photo.url && (
          <button
            type="button"
            className="button button--outline is-full"
            disabled={pending}
            onClick={photo.remove}
          >
            사진 빼기
          </button>
        )}
        <TextField
          label="이름"
          name="name"
          defaultValue={player?.name}
          maxLength={20}
          autoComplete="off"
          required
        />
        <TextField
          label="등번호"
          name="number"
          defaultValue={player?.number}
          inputMode="numeric"
          maxLength={3}
          autoComplete="off"
          optional
        />
        <SelectField
          label="포지션"
          name="position"
          options={POSITIONS}
          defaultValue={player?.position}
        />
        <TextField
          label="학번"
          name="admission_year"
          defaultValue={player?.admission_year}
          placeholder="예: 24"
          inputMode="numeric"
          maxLength={6}
          autoComplete="off"
          optional
        />
        <TextField
          label="학부"
          name="major"
          defaultValue={player?.major}
          maxLength={30}
          autoComplete="off"
          optional
          full
        />
        <p className="line line--first is-full">
          <strong>홈페이지에 표시</strong>
          <LiveSwitch
            label="홈페이지에 표시"
            name="is_visible"
            checked={isVisible}
            onChange={setIsVisible}
          />
        </p>
        <p className="panel__note is-full">
          이름, 학번, 학부, 사진은 누구나 볼 수 있습니다. 본인이 동의한 내용만 올려 주세요.
        </p>
        <div className="form-buttons is-full">
          <button className="button" disabled={pending || photo.working}>
            {pending ? "저장하는 중" : "저장하기"}
          </button>
          {player && (
            <button
              type="button"
              className="button button--danger"
              disabled={pending}
              onClick={props.onDelete}
            >
              삭제
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
