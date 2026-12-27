"use client";

import { useState } from "react";
import { Photo } from "@/components/photo";
import type { EditablePage } from "@/lib/content/admin";
import { DropZone, EditorField, Panel, TextField } from "../admin-ui";

export function PageEditor({ pages }: { pages: EditablePage[] }) {
  const [label, setLabel] = useState(pages[0].label);
  const page = pages.find((item) => item.label === label) ?? pages[0];
  const isGreeting = page.label === "인사말";
  const form = (
    <div className="form-grid">
      <TextField label="제목" defaultValue={page.title} full />
      <EditorField label="본문" tools={["굵게", "링크"]} placeholder={page.body} />
      {isGreeting && (
        <>
          <TextField label="직책" defaultValue="회장" />
          <TextField label="이름" defaultValue="이름" />
          <div className="field is-full">
            <span className="field__label">단체 사진</span>
            <DropZone title="사진을 끌어다 놓으세요" hint="가로로 긴 사진이 어울립니다" />
          </div>
        </>
      )}
    </div>
  );
  return (
    <div className="admin-grid admin-grid--pages">
      <Panel title="수정할 페이지">
        <ul className="page-picker">
          {pages.map((item) => (
            <li key={item.label}>
              <button
                type="button"
                aria-pressed={item === page}
                onClick={() => setLabel(item.label)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel key={page.label} title={page.label}>
        {isGreeting ? (
          <div className="greeting-editor">
            <div>
              <Photo className="edit-photo" photo={null} placeholder="person" />
              <DropZone title="사진 바꾸기" hint="JPG 또는 PNG" />
            </div>
            {form}
          </div>
        ) : (
          form
        )}
      </Panel>
    </div>
  );
}
