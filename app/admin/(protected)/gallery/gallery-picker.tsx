"use client";

import { useState } from "react";
import { ALL, FilterBar } from "@/components/list-controls";
import { Photo } from "@/components/photo";
import type { GalleryPhoto } from "@/lib/content/types";
import { formatDate } from "@/lib/format";

export function GalleryPicker({
  photos,
  categories,
}: {
  photos: GalleryPhoto[];
  categories: string[];
}) {
  const [category, setCategory] = useState(ALL);
  return (
    <>
      <FilterBar label="사진 분류" options={categories} value={category} onChange={setCategory} />
      <ul className="pick-cards">
        {photos
          .filter((photo) => category === ALL || photo.category === category)
          .map((photo) => (
            <li key={photo.id}>
              <label className="pick-card">
                <input type="checkbox" className="pick-card__check" />
                <Photo photo={photo.photo} sizes="(max-width: 760px) 50vw, 280px" />
                <span className="pick-card__text">
                  <strong>{photo.title}</strong>
                  {formatDate(photo.date)}
                </span>
              </label>
            </li>
          ))}
      </ul>
    </>
  );
}
